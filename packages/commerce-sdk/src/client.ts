import type {
  CheckoutRequest, Collection, OrderView, Product, StoreConfig, PartnerApplication, PartnerMe, PartnerSales, CouponCheck,
} from "./types.ts";

export class CommerceError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type ClientOptions = {
  baseUrl: string;            // e.g. http://localhost:4000
  store: string;              // store id, e.g. "printpro"
  token?: string;             // customer access token (Keycloak), optional
  fetchInit?: RequestInit & { next?: { revalidate?: number; tags?: string[] } };
};

/** One client per store. Every storefront talks to the Commerce API only through this. */
export function createCommerceClient(opts: ClientOptions) {
  const base = `${opts.baseUrl.replace(/\/$/, "")}/v1/stores/${encodeURIComponent(opts.store)}`;

  async function call<T>(path: string, init: RequestInit = {}, cache = true): Promise<T> {
    const headers: Record<string, string> = { accept: "application/json" };
    if (init.body) headers["content-type"] = "application/json";
    if (opts.token) headers.authorization = `Bearer ${opts.token}`;
    const res = await fetch(`${base}${path}`, {
      ...(cache ? opts.fetchInit : { cache: "no-store" }),
      ...init,
      headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new CommerceError(res.status, data?.error ?? "error", data?.message ?? res.statusText);
    return data as T;
  }

  return {
    config: () => call<StoreConfig>("/config"),
    products: (collection?: string) => call<Product[]>(`/products${collection ? `?collection=${encodeURIComponent(collection)}` : ""}`),
    product: (slug: string) => call<Product>(`/products/${encodeURIComponent(slug)}`),
    collections: () => call<Collection[]>("/collections"),
    checkout: (body: CheckoutRequest) => call<OrderView>("/checkout", { method: "POST", body: JSON.stringify(body) }, false),
    order: (id: string, key: string) => call<OrderView>(`/orders/${encodeURIComponent(id)}?key=${encodeURIComponent(key)}`, {}, false),
    checkCoupon: (body: { code: string; items: { productId: number; size?: string; qty: number }[]; email?: string }) =>
      call<CouponCheck>("/coupons/check", { method: "POST", body: JSON.stringify(body) }, false),
    myOrders: () => call<OrderView[]>("/me/orders", {}, false),
    myPartner: () => call<PartnerMe>("/me/partner", {}, false),
    applyPartner: (body: PartnerApplication) => call<PartnerMe>("/me/partner", { method: "POST", body: JSON.stringify(body) }, false),
    partnerSales: (from?: string, to?: string) =>
      call<PartnerSales>(`/me/partner/sales?${new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) })}`, {}, false),
    /** Test mode only: pretend the customer paid a test (mock) charge. */
    mockPay: (id: string, key: string) =>
      call<OrderView>(`/orders/${encodeURIComponent(id)}/mock-pay?key=${encodeURIComponent(key)}`, { method: "POST" }, false),
  };
}

export type CommerceClient = ReturnType<typeof createCommerceClient>;
