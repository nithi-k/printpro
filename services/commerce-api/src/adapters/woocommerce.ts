import type { Collection, Product } from "../../../../packages/commerce-sdk/src/types.ts";
import { HttpError } from "../core/http.ts";
import type { Backend, BackendOrderInput, Coupon } from "./types.ts";

/**
 * WooCommerce backend — talks only to the WooCommerce REST API v3 (authenticated).
 * WordPress can therefore stay hidden from the internet: shoppers never reach it.
 * Auth: Basic with a WooCommerce API key (ck_/cs_, needs HTTPS) or a WordPress
 * application password (works over http in local development).
 * Product images are served through the Commerce API (/v1/stores/:store/media/…).
 */
const decode = (s = "") =>
  s.replace(/&#0?38;|&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/&#8220;|&#8221;/g, '"')
    .replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const slugify = (s: string) => decode(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9ก-๙]+/g, "-").replace(/^-|-$/g, "");

type Term = { id: number; name: string; slug: string };
type V3Attribute = { id: number; name: string; slug?: string; options: string[]; variation: boolean };
type V3Product = {
  id: number; slug: string; name: string; status: string; short_description: string; description: string;
  price: string; regular_price: string; sale_price: string; on_sale: boolean;
  images: { src: string }[]; tags: Term[]; categories: Term[]; attributes: V3Attribute[];
  variations: number[]; stock_status: "instock" | "outofstock" | "onbackorder"; menu_order: number;
};
type V3Variation = { id: number; attributes: { id: number; name: string; slug?: string; option: string }[]; stock_status: string; purchasable: boolean; status: string };
type V3Category = { id: number; slug: string; name: string; description: string; image: { src: string } | null; parent: number; count: number; menu_order?: number };

const isAttr = (a: { name: string; slug?: string }, key: string) => a.slug === `pa_${key}` || a.name.toLowerCase() === key;

export function wooBackend(opts: { url: string; user: string; password: string; mediaBase: string }): Backend {
  const base = opts.url.replace(/\/$/, "");
  const auth = "Basic " + Buffer.from(`${opts.user}:${opts.password}`).toString("base64");
  const cache = new Map<string, { at: number; data: unknown }>();
  const TTL = 60_000; // back office edits clear it via /revalidate

  /** wp-content/uploads URLs → Commerce API media URLs (customers never see WordPress). */
  const media = (src: string) => {
    const m = /\/wp-content\/uploads\/(.+)$/.exec(src);
    return m ? `${opts.mediaBase}/${m[1]}` : src;
  };

  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    if (!opts.user || !opts.password) throw new HttpError(500, "backend_not_configured", "Store backend credentials are missing (Platform admin › Stores)");
    const res = await fetch(`${base}/wp-json/wc/v3${path}`, {
      method,
      headers: { authorization: auth, "content-type": "application/json", accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30_000),
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) throw new HttpError(502, "backend_error", `WooCommerce ${res.status}: ${data.message ?? path}`);
    return data;
  }

  async function get<T>(path: string, useCache = true): Promise<T> {
    const hit = cache.get(path);
    if (useCache && hit && Date.now() - hit.at < TTL) return hit.data as T;
    const data = await call<T>("GET", path);
    cache.set(path, { at: Date.now(), data });
    return data;
  }

  async function categoryId(slug: string): Promise<number | null> {
    const list = await get<V3Category[]>(`/products/categories?slug=${encodeURIComponent(slug)}`);
    return list[0]?.id ?? null;
  }

  const variationsOf = (id: number, useCache = true) => get<V3Variation[]>(`/products/${id}/variations?per_page=100`, useCache);
  const sizeOf = (v: V3Variation) => v.attributes.find((a) => isAttr(a, "size"))?.option ?? v.attributes[0]?.option ?? "";

  function toProduct(w: V3Product, soldOut?: string[]): Product {
    const price = Number(w.price || w.regular_price || 0);
    const regular = Number(w.regular_price || 0);
    const attr = (key: string) => w.attributes.find((a) => isAttr(a, key));
    const artist = attr("artist")?.options[0];
    const images = w.images.map((i) => media(i.src));
    return {
      id: w.id, slug: w.slug, name: decode(w.name), price,
      compareAt: w.on_sale && regular > price ? regular : undefined,
      image: images[0] ?? "", images,
      badge: w.tags[0] ? decode(w.tags[0].name) : undefined,
      sizes: attr("size")?.options ?? [],
      soldOut: soldOut?.length ? soldOut : undefined,
      fit: attr("fit")?.options[0],
      band: artist ? slugify(artist) : undefined, bandName: artist ? decode(artist) : undefined,
      details: w.short_description, description: w.description,
      collection: w.categories[0]?.slug ?? "", inStock: w.stock_status !== "outofstock",
    };
  }

  /** Sizes whose variation is out of stock (shown as sold out in the shop). */
  async function soldOutSizes(w: V3Product, useCache = true) {
    if (!w.variations.length) return [];
    return (await variationsOf(w.id, useCache)).filter((v) => v.stock_status === "outofstock" || !v.purchasable).map(sizeOf);
  }

  return {
    type: "woocommerce",

    async products(collection) {
      let q = "";
      if (collection) {
        const id = await categoryId(collection);
        if (!id) return [];
        q = `&category=${id}`;
      }
      const list = await get<V3Product[]>(`/products?status=publish&per_page=100&orderby=menu_order&order=asc${q}`);
      return list.map((w) => toProduct(w));
    },

    async product(slug) {
      const list = await get<V3Product[]>(`/products?status=publish&slug=${encodeURIComponent(slug)}`);
      return list[0] ? toProduct(list[0], await soldOutSizes(list[0])) : null;
    },

    async productById(id) {
      // Checkout: always fresh (price + stock), never cached.
      try {
        const w = await call<V3Product>("GET", `/products/${id}`);
        if (w.status !== "publish") return null;
        const vars = w.variations.length ? await variationsOf(id, false) : [];
        const available = vars.filter((v) => v.stock_status !== "outofstock" && v.purchasable && v.status === "publish");
        return {
          ...toProduct(w, vars.filter((v) => !available.includes(v)).map(sizeOf)),
          variations: available.map((v) => ({ id: v.id, size: sizeOf(v) })),
        };
      } catch (e) {
        if (e instanceof HttpError && /WooCommerce 404/.test(e.message)) return null;
        throw e;
      }
    },

    async collections(): Promise<Collection[]> {
      // Empty collections are listed too ("artwork coming soon"). Order: WooCommerce drag order, then newest slug first.
      const cats = await get<V3Category[]>("/products/categories?per_page=100&hide_empty=false");
      return cats
        .filter((c) => c.slug !== "uncategorized" && c.parent === 0)
        .sort((a, b) => (a.menu_order ?? 0) - (b.menu_order ?? 0) || b.slug.localeCompare(a.slug))
        .map((c) => ({ slug: c.slug, name: decode(c.name), description: decode(c.description.replace(/<[^>]+>/g, "")), image: c.image ? media(c.image.src) : undefined }));
    },

    /** Stream an uploaded image from WordPress (used by the media route). */
    async media(path: string) {
      return fetch(`${base}/wp-content/uploads/${path}`, { signal: AbortSignal.timeout(20_000) });
    },

    async createOrder(o: BackendOrderInput) {
      const [first, ...rest] = o.customer.name.trim().split(/\s+/);
      const addr = {
        first_name: first ?? "", last_name: rest.join(" "),
        address_1: o.shipping.line1, address_2: [o.shipping.line2, o.shipping.district].filter(Boolean).join(" "),
        city: o.shipping.city, state: o.shipping.province, postcode: o.shipping.postcode, country: o.shipping.country || "TH",
        phone: o.shipping.phone || o.customer.phone,
      };
      const order = await call<{ id: number; total: string; currency: string }>("POST", "/orders", {
        status: "pending",
        set_paid: false,
        payment_method: "cbg_platform",
        payment_method_title: o.paymentTitle,
        billing: { ...addr, email: o.customer.email, phone: o.customer.phone },
        shipping: addr,
        customer_note: o.note ?? "",
        line_items: o.lines.map((l) => ({ product_id: l.productId, variation_id: l.variationId, quantity: l.qty })),
        shipping_lines: [{ method_id: o.shippingFee > 0 ? "flat_rate" : "free_shipping", method_title: o.shippingFee > 0 ? "ค่าจัดส่ง" : "ส่งฟรี", total: o.shippingFee.toFixed(2) }],
        ...(o.coupon ? { coupon_lines: [{ code: o.coupon }] } : {}),
        meta_data: [{ key: "_cbg_platform_order", value: o.platformOrderId }],
      }).catch((e: HttpError) => {
        // WooCommerce validates the coupon again (limits, expiry…) — show its reason to the customer
        if (o.coupon && /coupon/i.test(e.message)) throw new HttpError(409, "coupon_invalid", e.message.replace(/^WooCommerce \d+: /, ""));
        throw e;
      }) as { id: number; total: string; currency: string; discount_total?: string };
      return { backendOrderId: String(order.id), total: Number(order.total), currency: order.currency, discount: Number(order.discount_total ?? 0) };
    },

    async coupon(code) {
      type V3Coupon = { code: string; discount_type: string; amount: string; free_shipping: boolean; date_expires_gmt: string | null; usage_limit: number | null;
        usage_count: number; minimum_amount: string; maximum_amount: string; product_ids: number[]; excluded_product_ids: number[];
        product_categories: number[]; excluded_product_categories: number[]; email_restrictions: string[]; status: string };
      const list = await call<V3Coupon[]>("GET", `/coupons?code=${encodeURIComponent(code.trim())}`);
      const c = list.find((x) => x.code.toLowerCase() === code.trim().toLowerCase() && x.status === "publish");
      if (!c) return null;
      const cats = await get<V3Category[]>("/products/categories?per_page=100&hide_empty=false");
      const slugOf = (ids: number[]) => ids.map((id) => cats.find((x) => x.id === id)?.slug).filter(Boolean) as string[];
      return {
        code: c.code, type: (["percent", "fixed_cart", "fixed_product"].includes(c.discount_type) ? c.discount_type : "fixed_cart") as Coupon["type"],
        amount: Number(c.amount), freeShipping: c.free_shipping, expires: c.date_expires_gmt ? c.date_expires_gmt + "Z" : null,
        usageLimit: c.usage_limit, usageCount: c.usage_count, minSpend: Number(c.minimum_amount || 0), maxSpend: Number(c.maximum_amount || 0),
        productIds: c.product_ids, excludedProductIds: c.excluded_product_ids, collections: slugOf(c.product_categories),
        excludedCollections: slugOf(c.excluded_product_categories), emails: c.email_restrictions.map((x) => x.toLowerCase()),
      };
    },

    async setOrderStatus(id, status, ref) {
      const body =
        status === "paid" ? { status: "processing", set_paid: true, transaction_id: ref ?? "" }
        : { status: status === "failed" ? "failed" : "cancelled" };
      await call("PUT", `/orders/${id}`, body);
    },

    clearCache() {
      cache.clear();
    },

    async test() {
      try {
        const products = await call<V3Product[]>("GET", "/products?per_page=1");
        await call("GET", "/orders?per_page=1");
        return { ok: true, message: `Connected: products (${products.length ? "found" : "none yet"}) and orders API both work.` };
      } catch (e) {
        return { ok: false, message: (e as Error).message };
      }
    },
  };
}
