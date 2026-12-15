import crypto from "node:crypto";
import { db, now } from "../core/db.ts";
import { HttpError } from "../core/http.ts";
import type { Identity } from "../core/auth.ts";
import { storeContext } from "./stores.ts";

/**
 * Collection partners: artists who co-create a collection. A partner logs in with their normal
 * Keycloak account, applies, and once approved by the team sees sales for THEIR collections only.
 * Only paid orders count. Customer details are never exposed to partners.
 */
export type PartnerStatus = "pending" | "approved" | "rejected" | "suspended";
export type Partner = {
  id: string; storeId: string; sub: string; email: string; name: string;
  artistName: string; phone: string; links: string; message: string;
  status: PartnerStatus; collections: string[]; royaltyPct: number; adminNote: string;
  createdAt: string; updatedAt: string;
};
type Row = Record<string, string | number>;
const fromRow = (r: Row): Partner => ({
  id: String(r.id), storeId: String(r.store_id), sub: String(r.sub), email: String(r.email), name: String(r.name),
  artistName: String(r.artist_name), phone: String(r.phone), links: String(r.links), message: String(r.message),
  status: r.status as PartnerStatus, collections: JSON.parse(String(r.collections)) as string[], royaltyPct: Number(r.royalty_pct),
  adminNote: String(r.admin_note), createdAt: String(r.created_at), updatedAt: String(r.updated_at),
});

export type PartnerApplication = { artistName: string; phone?: string; links?: string; message?: string };
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export const partners = {
  list(storeId?: string): Partner[] {
    const rows = storeId
      ? db.prepare("SELECT * FROM partners WHERE store_id = ? ORDER BY created_at DESC").all(storeId)
      : db.prepare("SELECT * FROM partners ORDER BY created_at DESC").all();
    return (rows as Row[]).map(fromRow);
  },
  get(id: string): Partner | null {
    const r = db.prepare("SELECT * FROM partners WHERE id = ?").get(id) as Row | undefined;
    return r ? fromRow(r) : null;
  },
  forUser(storeId: string, sub: string): Partner | null {
    const r = db.prepare("SELECT * FROM partners WHERE store_id = ? AND sub = ?").get(storeId, sub) as Row | undefined;
    return r ? fromRow(r) : null;
  },
  apply(storeId: string, user: Identity, a: PartnerApplication): Partner {
    if (!user.email) throw new HttpError(400, "email_required", "Please verify your email first");
    const artistName = clip(a.artistName, 120);
    if (!artistName) throw new HttpError(400, "bad_request", "Artist / brand name is required");
    const phone = clip(a.phone, 40), digits = phone.replace(/[\s\-().]/g, "");
    if (!(/^0\d{8,9}$/.test(digits) || /^\+66\d{8,9}$/.test(digits) || /^\+(?!66)[1-9]\d{7,14}$/.test(digits)))
      throw new HttpError(400, "bad_phone", "Please enter a valid phone number");
    if (!clip(a.links, 1000)) throw new HttpError(400, "bad_request", "Links are required");
    if (clip(a.message, 2000).length < 10) throw new HttpError(400, "bad_request", "Please tell us a little more about your art");
    const existing = this.forUser(storeId, user.sub);
    if (existing && existing.status !== "rejected") throw new HttpError(409, "already_applied", "You have already applied");
    const t = now();
    if (existing) {
      db.prepare(`UPDATE partners SET artist_name=?, phone=?, links=?, message=?, status='pending', email=?, name=?, updated_at=? WHERE id=?`)
        .run(artistName, clip(a.phone, 40), clip(a.links, 1000), clip(a.message, 2000), user.email, user.name, t, existing.id);
      return this.get(existing.id)!;
    }
    const id = "ptn_" + crypto.randomBytes(8).toString("hex");
    db.prepare(`INSERT INTO partners (id, store_id, sub, email, name, artist_name, phone, links, message, status, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?, 'pending', ?, ?)`)
      .run(id, storeId, user.sub, user.email, user.name, artistName, clip(a.phone, 40), clip(a.links, 1000), clip(a.message, 2000), t, t);
    return this.get(id)!;
  },
  update(id: string, f: { status: PartnerStatus; collections: string[]; royaltyPct: number; adminNote: string; artistName: string }) {
    if (!["pending", "approved", "rejected", "suspended"].includes(f.status)) throw new HttpError(400, "bad_request", "Bad status");
    if (!(f.royaltyPct >= 0 && f.royaltyPct <= 100)) throw new HttpError(400, "bad_request", "Royalty must be 0–100%");
    db.prepare("UPDATE partners SET status=?, collections=?, royalty_pct=?, admin_note=?, artist_name=?, updated_at=? WHERE id=?")
      .run(f.status, JSON.stringify(f.collections), f.royaltyPct, clip(f.adminNote, 2000), clip(f.artistName, 120) || "—", now(), id);
  },
};

/** What the partner sees about themselves. */
export function partnerView(p: Partner | null) {
  if (!p) return { status: "none" as const };
  return { status: p.status, artistName: p.artistName, collections: p.status === "approved" ? p.collections : [], royaltyPct: p.status === "approved" ? p.royaltyPct : 0, appliedAt: p.createdAt };
}

const BKK = 7 * 3600_000;
const day = (iso: string) => new Date(new Date(iso).getTime() + BKK).toISOString().slice(0, 10);

export type PartnerSales = {
  artistName: string; royaltyPct: number; collections: { slug: string; name: string }[];
  from: string; to: string;
  totals: { orders: number; units: number; sales: number; royalty: number };
  byProduct: { productId: number; name: string; image: string; collection: string; units: number; sales: number }[];
  bySize: { size: string; units: number }[];
  byDay: { date: string; units: number; sales: number }[];
};

/** Sales for an approved partner's collections. Dates are Bangkok calendar days (YYYY-MM-DD), inclusive. */
export async function partnerSales(storeId: string, user: Identity, fromQ?: string | null, toQ?: string | null): Promise<PartnerSales> {
  const p = partners.forUser(storeId, user.sub);
  if (!p || p.status !== "approved") throw new HttpError(403, "not_partner", "Your partner account is not active");
  const ok = (d?: string | null) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);
  const to = ok(toQ) ?? day(now());
  const from = ok(fromQ) ?? day(new Date(Date.parse(to) - 29 * 86400_000).toISOString());
  const { backend } = storeContext(storeId);
  const cols = await backend.collections().catch(() => []);
  const mine = new Set(p.collections);

  // Older orders may not carry the collection on each line — fall back to the catalog.
  let catalog: Map<number, string> | null = null;
  const collectionOf = async (productId: number) => {
    if (!catalog) catalog = new Map((await backend.products().catch(() => [])).map((x) => [x.id, x.collection]));
    return catalog.get(productId) ?? "";
  };

  const startUtc = new Date(Date.parse(from) - BKK).toISOString();
  const endUtc = new Date(Date.parse(to) + 86400_000 - BKK).toISOString();
  const rows = db.prepare("SELECT items, created_at FROM orders WHERE store_id = ? AND status = 'paid' AND created_at >= ? AND created_at < ?")
    .all(storeId, startUtc, endUtc) as Row[];

  const byProduct = new Map<number, PartnerSales["byProduct"][number]>();
  const bySize = new Map<string, number>();
  const byDay = new Map<string, { units: number; sales: number }>();
  let orders = 0;
  for (const r of rows) {
    const items = JSON.parse(String(r.items)) as { productId: number; name: string; image: string; size?: string; qty: number; price: number; collection?: string }[];
    let counted = false;
    for (const i of items) {
      const col = i.collection ?? (await collectionOf(i.productId));
      if (!mine.has(col)) continue;
      counted = true;
      const amt = i.price * i.qty;
      const bp = byProduct.get(i.productId) ?? { productId: i.productId, name: i.name, image: i.image, collection: col, units: 0, sales: 0 };
      bp.units += i.qty; bp.sales += amt; byProduct.set(i.productId, bp);
      const sz = i.size || "—"; bySize.set(sz, (bySize.get(sz) ?? 0) + i.qty);
      const d = day(String(r.created_at)); const bd = byDay.get(d) ?? { units: 0, sales: 0 };
      bd.units += i.qty; bd.sales += amt; byDay.set(d, bd);
    }
    if (counted) orders++;
  }
  // Fill every day in range so the chart has no gaps (cap at 400 days).
  const days: PartnerSales["byDay"] = [];
  for (let t = Date.parse(from), n = 0; t <= Date.parse(to) && n < 400; t += 86400_000, n++) {
    const d = new Date(t).toISOString().slice(0, 10);
    days.push({ date: d, ...(byDay.get(d) ?? { units: 0, sales: 0 }) });
  }
  const list = [...byProduct.values()].sort((a, b) => b.sales - a.sales);
  const units = list.reduce((s, x) => s + x.units, 0);
  const sales = Math.round(list.reduce((s, x) => s + x.sales, 0) * 100) / 100;
  const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];
  return {
    artistName: p.artistName, royaltyPct: p.royaltyPct,
    collections: p.collections.map((slug) => ({ slug, name: cols.find((c) => c.slug === slug)?.name ?? slug })),
    from, to,
    totals: { orders, units, sales, royalty: Math.round(sales * p.royaltyPct) / 100 },
    byProduct: list,
    bySize: [...bySize.entries()].map(([size, units]) => ({ size, units }))
      .sort((a, b) => (SIZE_ORDER.indexOf(a.size) + 1 || 99) - (SIZE_ORDER.indexOf(b.size) + 1 || 99)),
    byDay: days,
  };
}
