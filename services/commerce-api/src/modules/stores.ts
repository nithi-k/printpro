import { db, now } from "../core/db.ts";
import { decrypt, encrypt } from "../core/crypto.ts";
import { HttpError } from "../core/http.ts";
import { companies, type Company } from "./companies.ts";
import { createBackend, type Backend } from "../adapters/index.ts";
import type { ShippingRules } from "../../../../packages/commerce-sdk/src/types.ts";

/**
 * Store = one website. Points to a company (legal entity + payment gateway) and a backend
 * (WooCommerce today). Several stores can share one company.
 */
export type Store = {
  id: string; name: string; url: string; companyId: string;
  backendType: "woocommerce"; backendUrl: string; backendUser: string; backendSecret: string;
  currency: string; orderPrefix: string;
  shipping: ShippingRules;
  erpType: "none" | "webhook"; erpUrl: string; erpSecret: string;
  createdAt: string; updatedAt: string;
};

type Row = Record<string, string> & Record<"shipping_first" | "shipping_additional" | "free_shipping_over", number>;
const fromRow = (r: Row): Store => ({
  id: r.id, name: r.name, url: r.url, companyId: r.company_id,
  backendType: r.backend_type as Store["backendType"], backendUrl: r.backend_url, backendUser: r.backend_user,
  backendSecret: decrypt(r.backend_secret), currency: r.currency, orderPrefix: r.order_prefix,
  shipping: { first: Number(r.shipping_first), additional: Number(r.shipping_additional), freeOver: Number(r.free_shipping_over) },
  erpType: r.erp_type as Store["erpType"], erpUrl: r.erp_url, erpSecret: decrypt(r.erp_secret),
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const money = (n: unknown) => Math.max(0, Math.round((Number(n) || 0) * 100) / 100);

export const stores = {
  list(): Store[] {
    return (db.prepare("SELECT * FROM stores ORDER BY name").all() as Row[]).map(fromRow);
  },
  get(id: string): Store | null {
    const r = db.prepare("SELECT * FROM stores WHERE id = ?").get(id) as Row | undefined;
    return r ? fromRow(r) : null;
  },
  require(id: string): Store {
    const s = this.get(id);
    if (!s) throw new HttpError(404, "store_not_found", `Store ${id} not found`);
    return s;
  },
  save(input: Partial<Store> & { id: string; name: string; companyId: string }): Store {
    if (!/^[a-z0-9-]{2,40}$/.test(input.id)) throw new HttpError(400, "bad_id", "Store ID: 2-40 lowercase letters, numbers or dashes");
    companies.require(input.companyId);
    const prev = this.get(input.id);
    const s = { ...prev, ...input } as Store;
    const backendSecret = input.backendSecret || prev?.backendSecret || "";
    const erpSecret = input.erpSecret || prev?.erpSecret || "";
    const t = now();
    db.prepare(`INSERT INTO stores (id, name, url, company_id, backend_type, backend_url, backend_user, backend_secret, currency, order_prefix, erp_type, erp_url, erp_secret, shipping_first, shipping_additional, free_shipping_over, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, url=excluded.url, company_id=excluded.company_id, backend_type=excluded.backend_type,
        backend_url=excluded.backend_url, backend_user=excluded.backend_user, backend_secret=excluded.backend_secret, currency=excluded.currency,
        order_prefix=excluded.order_prefix, erp_type=excluded.erp_type, erp_url=excluded.erp_url, erp_secret=excluded.erp_secret,
        shipping_first=excluded.shipping_first, shipping_additional=excluded.shipping_additional, free_shipping_over=excluded.free_shipping_over, updated_at=excluded.updated_at`)
      .run(s.id, s.name, (s.url ?? "").replace(/\/$/, ""), s.companyId, s.backendType ?? "woocommerce", (s.backendUrl ?? "").replace(/\/$/, ""),
        s.backendUser ?? "", encrypt(backendSecret), s.currency || "THB", (s.orderPrefix || s.id.slice(0, 3)).toUpperCase(),
        s.erpType ?? "none", s.erpUrl ?? "", encrypt(erpSecret),
        money(s.shipping?.first), money(s.shipping?.additional), money(s.shipping?.freeOver), prev?.createdAt ?? t, t);
    backendCache.delete(s.id);
    return this.require(s.id);
  },
};

/** Everything a request needs about a store, resolved once. */
export type StoreContext = { store: Store; company: Company; backend: Backend };
const backendCache = new Map<string, { at: string; backend: Backend }>();

export function storeContext(id: string): StoreContext {
  const store = stores.require(id);
  const company = companies.require(store.companyId);
  let cached = backendCache.get(id);
  if (!cached || cached.at !== store.updatedAt) {
    cached = { at: store.updatedAt, backend: createBackend(store) };
    backendCache.set(id, cached);
  }
  return { store, company, backend: cached.backend };
}
