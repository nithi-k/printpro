import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { config } from "../core/config.ts";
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
  status: PartnerStatus; collections: string[]; royaltyPct: number; requestedPct: number; adminNote: string;
  createdAt: string; updatedAt: string;
};
type Row = Record<string, string | number>;
const fromRow = (r: Row): Partner => ({
  id: String(r.id), storeId: String(r.store_id), sub: String(r.sub), email: String(r.email), name: String(r.name),
  artistName: String(r.artist_name), phone: String(r.phone), links: String(r.links), message: String(r.message),
  status: r.status as PartnerStatus, collections: JSON.parse(String(r.collections)) as string[], royaltyPct: Number(r.royalty_pct), requestedPct: Number(r.requested_pct ?? 0),
  adminNote: String(r.admin_note), createdAt: String(r.created_at), updatedAt: String(r.updated_at),
});

export type PartnerApplication = { artistName: string; phone?: string; links?: string; message?: string; requestedPct?: number };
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
    const requestedPct = Number(a.requestedPct);
    if (!(requestedPct >= 1 && requestedPct <= 100)) throw new HttpError(400, "bad_request", "Royalty you'd like must be 1–100%");
    const existing = this.forUser(storeId, user.sub);
    if (existing && existing.status !== "rejected") throw new HttpError(409, "already_applied", "You have already applied");
    const t = now();
    if (existing) {
      db.prepare(`UPDATE partners SET artist_name=?, phone=?, links=?, message=?, requested_pct=?, status='pending', email=?, name=?, updated_at=? WHERE id=?`)
        .run(artistName, clip(a.phone, 40), clip(a.links, 1000), clip(a.message, 2000), requestedPct, user.email, user.name, t, existing.id);
      return this.get(existing.id)!;
    }
    const id = "ptn_" + crypto.randomBytes(8).toString("hex");
    db.prepare(`INSERT INTO partners (id, store_id, sub, email, name, artist_name, phone, links, message, requested_pct, status, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?, 'pending', ?, ?)`)
      .run(id, storeId, user.sub, user.email, user.name, artistName, clip(a.phone, 40), clip(a.links, 1000), clip(a.message, 2000), requestedPct, t, t);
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
  statement: StatementMonth[];
  payouts: PayoutView[];
  payoutSummary: { paid: number; unpaid: number; minPayout: number; payoutDay: number; nextPayoutDate: string };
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
  const st = await statement(p, storeId, collectionOf);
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
    ...st,
  };
}

/* ---------- monthly royalty statement + payouts ---------- */
export const MIN_PAYOUT = 1000;   // smaller balances roll over to the next payout
export const PAYOUT_DAY = 28;     // paid on the 28th of the month after the sales month

export type StatementMonth = { month: string; units: number; sales: number; royalty: number; status: "paid" | "unpaid" | "open"; payoutId?: string; paidAt?: string };
export type PayoutView = { id: string; from: string; to: string; amount: number; paidAt: string; reference: string; hasProof: boolean };
type PayoutRow = { id: string; partner_id: string; period_from: string; period_to: string; amount: number; paid_at: string; reference: string; proof_file: string; proof_type: string };
const payoutView = (r: PayoutRow): PayoutView => ({ id: r.id, from: r.period_from, to: r.period_to, amount: Number(r.amount), paidAt: r.paid_at, reference: r.reference, hasProof: Boolean(r.proof_file) });
const monthOf = (iso: string) => day(iso).slice(0, 7);

/** All-time royalty per Bangkok month for a partner, marked paid when a payout covers the month. */
export async function statement(p: Partner, storeId: string, collectionOf?: (id: number) => Promise<string>) {
  const mine = new Set(p.collections);
  const rows = db.prepare("SELECT items, created_at FROM orders WHERE store_id = ? AND status = 'paid' ORDER BY created_at").all(storeId) as Row[];
  const months = new Map<string, { units: number; sales: number }>();
  for (const r of rows) {
    for (const i of JSON.parse(String(r.items)) as { productId: number; qty: number; price: number; collection?: string }[]) {
      const col = i.collection ?? (collectionOf ? await collectionOf(i.productId) : "");
      if (!mine.has(col)) continue;
      const m = monthOf(String(r.created_at)); const v = months.get(m) ?? { units: 0, sales: 0 };
      v.units += i.qty; v.sales += i.price * i.qty; months.set(m, v);
    }
  }
  const payouts = payoutsFor(p.id);
  const current = monthOf(now());
  const list: StatementMonth[] = [...months.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([month, v]) => {
    const paid = payouts.find((x) => x.from <= month && month <= x.to);
    return {
      month, units: v.units, sales: Math.round(v.sales * 100) / 100, royalty: Math.round(v.sales * p.royaltyPct) / 100,
      status: paid ? "paid" : month === current ? "open" : "unpaid", payoutId: paid?.id, paidAt: paid?.paidAt,
    };
  });
  const sum = (f: (m: StatementMonth) => boolean) => Math.round(list.filter(f).reduce((a, m) => a + m.royalty, 0) * 100) / 100;
  const [y, mo] = current.split("-").map(Number);
  const next = new Date(Date.UTC(y, mo - 1, PAYOUT_DAY)); // this month's payout day, else next month's
  if (Number(day(now()).slice(8)) > PAYOUT_DAY) next.setUTCMonth(next.getUTCMonth() + 1);
  return {
    statement: list, payouts: payouts.map((x) => x),
    payoutSummary: { paid: Math.round(payouts.reduce((a, x) => a + x.amount, 0) * 100) / 100, unpaid: sum((m) => m.status === "unpaid"), minPayout: MIN_PAYOUT, payoutDay: PAYOUT_DAY, nextPayoutDate: next.toISOString().slice(0, 10) },
  };
}

export function payoutsFor(partnerId: string): PayoutView[] {
  return (db.prepare("SELECT * FROM partner_payouts WHERE partner_id = ? ORDER BY period_to DESC").all(partnerId) as PayoutRow[]).map(payoutView);
}

const proofDir = () => { const d = path.join(config.dataDir, "payout-proofs"); fs.mkdirSync(d, { recursive: true }); return d; };
const PROOF_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };

export const payouts = {
  /** proof = data URL (image or PDF), optional. */
  create(partnerId: string, f: { from: string; to: string; amount: number; paidAt: string; reference: string; proof?: string }) {
    const ym = /^\d{4}-\d{2}$/;
    if (!ym.test(f.from) || !ym.test(f.to) || f.from > f.to) throw new HttpError(400, "bad_request", "Pick the months this payment covers");
    if (!(f.amount > 0)) throw new HttpError(400, "bad_request", "Amount must be more than 0");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.paidAt)) throw new HttpError(400, "bad_request", "Pick the payment date");
    const overlap = payoutsFor(partnerId).find((x) => !(f.to < x.from || x.to < f.from));
    if (overlap) throw new HttpError(409, "overlap", `Months already covered by the payment of ${overlap.paidAt}`);
    const id = "pay_" + crypto.randomBytes(8).toString("hex");
    let file = "", type = "";
    if (f.proof) {
      const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(f.proof);
      if (!m || !PROOF_TYPES[m[1]]) throw new HttpError(400, "bad_request", "Proof must be a JPG, PNG, WEBP or PDF");
      const buf = Buffer.from(m[2], "base64");
      if (buf.length > 8_000_000) throw new HttpError(413, "too_large", "Proof file is too large (max 8 MB)");
      file = `${id}.${PROOF_TYPES[m[1]]}`; type = m[1];
      fs.writeFileSync(path.join(proofDir(), file), buf);
    }
    db.prepare(`INSERT INTO partner_payouts (id, partner_id, period_from, period_to, amount, paid_at, reference, proof_file, proof_type, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(id, partnerId, f.from, f.to, Math.round(f.amount * 100) / 100, f.paidAt, clip(f.reference, 200), file, type, now());
    return id;
  },
  remove(partnerId: string, id: string) {
    const r = db.prepare("SELECT * FROM partner_payouts WHERE id = ? AND partner_id = ?").get(id, partnerId) as PayoutRow | undefined;
    if (!r) return;
    if (r.proof_file) fs.rmSync(path.join(proofDir(), r.proof_file), { force: true });
    db.prepare("DELETE FROM partner_payouts WHERE id = ?").run(id);
  },
  proof(partnerId: string, id: string): { body: Buffer; type: string; name: string } {
    const r = db.prepare("SELECT * FROM partner_payouts WHERE id = ? AND partner_id = ?").get(id, partnerId) as PayoutRow | undefined;
    if (!r?.proof_file) throw new HttpError(404, "not_found", "No proof for this payment");
    return { body: fs.readFileSync(path.join(proofDir(), r.proof_file)), type: r.proof_type, name: `payment-${r.paid_at}.${r.proof_file.split(".").pop()}` };
  },
};

/** Proof of payment, for the partner who owns it. */
export function partnerProof(storeId: string, user: Identity, id: string) {
  const p = partners.forUser(storeId, user.sub);
  if (!p || p.status !== "approved") throw new HttpError(403, "not_partner", "Your partner account is not active");
  return payouts.proof(p.id, id);
}
