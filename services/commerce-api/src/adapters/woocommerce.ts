import type { Collection, Page, Product, SiteContent } from "../../../../packages/commerce-sdk/src/types.ts";
import { HttpError } from "../core/http.ts";
import type { Backend, BackendOrderInput } from "./types.ts";

/**
 * WooCommerce backend.
 * - Catalog & content: public Store API + PrintPro plugin endpoints (no secrets).
 * - Orders: WooCommerce REST API v3 with a WordPress application password (Basic auth).
 */
const decode = (s = "") =>
  s.replace(/&#0?38;|&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/&#8220;|&#8221;/g, '"')
    .replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

type WooTerm = { id: number; name: string; slug: string };
type WooProduct = {
  id: number; slug: string; name: string; short_description: string; description: string;
  prices: { price: string; regular_price: string; currency_minor_unit: number };
  images: { src: string }[]; tags: WooTerm[]; categories: WooTerm[];
  attributes: { taxonomy: string | null; name: string; terms: WooTerm[] }[];
  variations: { id: number; attributes: { name: string; value: string }[] }[];
  is_in_stock: boolean; on_sale: boolean;
};

function toProduct(w: WooProduct): Product {
  const unit = 10 ** (w.prices.currency_minor_unit ?? 2);
  const price = Number(w.prices.price) / unit;
  const regular = Number(w.prices.regular_price) / unit;
  const attr = (key: string) => w.attributes.find((a) => a.taxonomy === `pa_${key}` || a.name.toLowerCase() === key);
  const artist = attr("artist")?.terms[0];
  const images = w.images.map((i) => i.src);
  return {
    id: w.id, slug: w.slug, name: decode(w.name), price,
    compareAt: w.on_sale && regular > price ? regular : undefined,
    image: images[0] ?? "", images,
    badge: w.tags[0] ? decode(w.tags[0].name) : undefined,
    sizes: attr("size")?.terms.map((t) => t.name) ?? [],
    fit: attr("fit")?.terms[0]?.name,
    band: artist?.slug, bandName: artist ? decode(artist.name) : undefined,
    details: w.short_description, description: w.description,
    collection: w.categories[0]?.slug ?? "", inStock: w.is_in_stock,
  };
}

export function wooBackend(opts: { url: string; user: string; password: string }): Backend {
  const base = opts.url.replace(/\/$/, "");
  const auth = "Basic " + Buffer.from(`${opts.user}:${opts.password}`).toString("base64");
  const cache = new Map<string, { at: number; data: unknown }>();
  const TTL = 15_000;

  async function get<T>(path: string, useCache = true): Promise<T> {
    const hit = cache.get(path);
    if (useCache && hit && Date.now() - hit.at < TTL) return hit.data as T;
    const res = await fetch(`${base}${path}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new HttpError(502, "backend_error", `WooCommerce ${res.status} on ${path}`);
    const data = (await res.json()) as T;
    cache.set(path, { at: Date.now(), data });
    return data;
  }

  async function admin<T>(method: string, path: string, body?: unknown): Promise<T> {
    if (!opts.user || !opts.password) throw new HttpError(500, "backend_not_configured", "Store backend credentials are missing (Platform admin › Stores)");
    const res = await fetch(`${base}/wp-json/wc/v3${path}`, {
      method,
      headers: { authorization: auth, "content-type": "application/json", accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30_000),
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) throw new HttpError(502, "backend_error", `WooCommerce: ${data.message ?? res.status}`);
    return data;
  }

  return {
    type: "woocommerce",

    async products(collection) {
      const q = collection ? `&category=${encodeURIComponent(collection)}` : "";
      return (await get<WooProduct[]>(`/wp-json/wc/store/v1/products?per_page=100&orderby=menu_order&order=asc${q}`)).map(toProduct);
    },

    async product(slug) {
      const list = await get<WooProduct[]>(`/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}`);
      return list[0] ? toProduct(list[0]) : null;
    },

    async productById(id) {
      try {
        const w = await get<WooProduct>(`/wp-json/wc/store/v1/products/${id}`, false);
        const sizes = new Map((w.attributes.find((a) => a.taxonomy === "pa_size")?.terms ?? []).map((t) => [t.slug, t.name]));
        return {
          ...toProduct(w),
          variations: w.variations.map((v) => {
            const val = v.attributes[0]?.value ?? "";
            return { id: v.id, size: sizes.get(val) ?? val };
          }),
        };
      } catch {
        return null;
      }
    },

    async collections(): Promise<Collection[]> {
      const cats = await get<{ slug: string; name: string; description: string; image: { src: string } | null; parent: number }[]>(
        "/wp-json/wc/store/v1/products/categories"
      );
      return cats
        .filter((c) => c.slug !== "uncategorized" && c.parent === 0)
        .map((c) => ({ slug: c.slug, name: decode(c.name), description: decode(c.description.replace(/<[^>]+>/g, "")), image: c.image?.src }));
    },

    async site(): Promise<SiteContent | null> {
      try {
        const d = await get<SiteContent>("/wp-json/printpro/v1/site");
        return {
          settings: d.settings,
          slides: d.slides.map((s) => ({ ...s, title: decode(s.title) })),
          tiles: d.tiles.map((s) => ({ ...s, title: decode(s.title) })),
          pages: d.pages.map((p) => ({ ...p, title: decode(p.title) })),
        };
      } catch {
        return null; // plugin not installed on this WordPress — store runs without CMS content
      }
    },

    async page(slug): Promise<Page | null> {
      const list = await get<{ slug: string; title: { rendered: string }; content: { rendered: string } }[]>(
        `/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=slug,title,content`
      );
      return list[0] ? { slug: list[0].slug, title: decode(list[0].title.rendered), content: list[0].content.rendered } : null;
    },

    async createOrder(o: BackendOrderInput) {
      const [first, ...rest] = o.customer.name.trim().split(/\s+/);
      const addr = {
        first_name: first ?? "", last_name: rest.join(" "),
        address_1: o.shipping.line1, address_2: [o.shipping.line2, o.shipping.district].filter(Boolean).join(" "),
        city: o.shipping.city, state: o.shipping.province, postcode: o.shipping.postcode, country: o.shipping.country || "TH",
        phone: o.shipping.phone || o.customer.phone,
      };
      const order = await admin<{ id: number; total: string; currency: string }>("POST", "/orders", {
        status: "pending",
        set_paid: false,
        payment_method: "cbg_platform",
        payment_method_title: o.paymentTitle,
        billing: { ...addr, email: o.customer.email, phone: o.customer.phone },
        shipping: addr,
        customer_note: o.note ?? "",
        line_items: o.lines.map((l) => ({ product_id: l.productId, variation_id: l.variationId, quantity: l.qty })),
        shipping_lines: [{ method_id: o.shippingFee > 0 ? "flat_rate" : "free_shipping", method_title: o.shippingFee > 0 ? "ค่าจัดส่ง" : "ส่งฟรี", total: o.shippingFee.toFixed(2) }],
        meta_data: [{ key: "_cbg_platform_order", value: o.platformOrderId }],
      });
      return { backendOrderId: String(order.id), total: Number(order.total), currency: order.currency };
    },

    async setOrderStatus(id, status, ref) {
      const body =
        status === "paid" ? { status: "processing", set_paid: true, transaction_id: ref ?? "" }
        : { status: status === "failed" ? "failed" : "cancelled" };
      await admin("PUT", `/orders/${id}`, body);
    },

    clearCache() {
      cache.clear();
    },

    async test() {
      try {
        const products = await get<WooProduct[]>("/wp-json/wc/store/v1/products?per_page=1", false);
        if (!opts.user) return { ok: false, message: `Catalog OK (${products.length ? "has products" : "empty"}), but no API user set — orders can't be created.` };
        await admin("GET", "/orders?per_page=1");
        return { ok: true, message: "Connected: catalog and orders API both work." };
      } catch (e) {
        return { ok: false, message: (e as Error).message };
      }
    },
  };
}
