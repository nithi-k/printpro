import { db } from "../core/db.ts";
import { sendMail } from "../core/mail.ts";
import { partners } from "./partners.ts";

/**
 * Emails when an order is paid (from noreply@):
 *  - the team (support@) — full order, customer and address, link to the admin
 *  - the customer — confirmation in Thai + English, link to the order status page
 *  - each artist whose collection is in the order — their items only, never customer details
 * Failures are logged and never affect the order.
 */
type Row = Record<string, string | number>;
type Item = { productId: number; name: string; size?: string; qty: number; price: number; image?: string; collection?: string };

const SHOP = () => (process.env.NEXTAUTH_URL || "https://printpromerch.com").replace(/\/$/, "");
const ADMIN = () => (process.env.ADMIN_URL || SHOP().replace("://", "://admin.")).replace(/\/$/, "");
const TEAM = () => process.env.ORDER_NOTIFY_TO || "support@printpromerch.com";
const e = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const thb = (n: number) => "฿" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f4f6;font-family:Helvetica,Arial,'Sarabun',sans-serif;color:#111">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff">
    <tr><td style="background:#000;padding:18px 24px;color:#fff;font-weight:800;letter-spacing:.04em;font-size:18px">PRINT<span style="color:#8b5cf6">PRO</span></td></tr>
    <tr><td style="padding:28px 24px"><h1 style="margin:0 0 16px;font-size:22px">${title}</h1>${body}</td></tr>
    <tr><td style="padding:16px 24px;background:#fafafa;color:#777;font-size:12px">PrintPro · printpromerch.com · <a href="mailto:support@printpromerch.com" style="color:#777">support@printpromerch.com</a></td></tr>
  </table></td></tr></table></body></html>`;
}
const button = (href: string, label: string) => `<p style="margin:24px 0"><a href="${e(href)}" style="background:#7b2fff;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700;display:inline-block">${e(label)}</a></p>`;
function itemsTable(items: Item[], withPrice = true) {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">${items.map((i) => `
    <tr style="border-top:1px solid #eee"><td style="padding:10px 0">${i.image ? `<img src="${e(i.image)}" width="44" height="44" style="object-fit:cover;vertical-align:middle;margin-right:10px">` : ""}<b>${e(i.name)}</b>${i.size ? ` · ${e(i.size)}` : ""}</td>
    <td style="padding:10px 0;text-align:right;white-space:nowrap">× ${i.qty}${withPrice ? `&nbsp;&nbsp;${thb(i.price * i.qty)}` : ""}</td></tr>`).join("")}</table>`;
}
function totals(r: Row, items: Item[]) {
  const sub = items.reduce((a, i) => a + i.price * i.qty, 0), fee = Number(r.shipping_fee ?? 0);
  return `<table width="100%" style="font-size:14px;margin-top:8px;border-top:2px solid #111">
    <tr><td style="padding:6px 0">ค่าสินค้า / Items</td><td align="right">${thb(sub)}</td></tr>
    ${Number(r.discount ?? 0) > 0 ? `<tr><td style="padding:6px 0;color:#7b2fff">ส่วนลด / Discount${r.coupon ? ` (${e(String(r.coupon).toUpperCase())})` : ""}</td><td align="right" style="color:#7b2fff">−${thb(Number(r.discount))}</td></tr>` : ""}
    <tr><td style="padding:6px 0">ค่าจัดส่ง / Shipping</td><td align="right">${fee ? thb(fee) : "ฟรี / Free"}</td></tr>
    <tr><td style="padding:6px 0"><b>รวม / Total</b></td><td align="right"><b>${thb(Number(r.total))}</b></td></tr></table>`;
}
function address(r: Row) {
  const s = JSON.parse(String(r.shipping || "{}")) as Record<string, string>;
  return [s.name || r.customer_name, s.line1 || s.address, s.line2, [s.district, s.city, s.province, s.postcode].filter(Boolean).join(" "), s.phone || r.customer_phone]
    .filter(Boolean).map((x) => e(x)).join("<br>");
}

export async function notifyOrderPaid(orderId: string) {
  const r = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Row | undefined;
  if (!r || r.status !== "paid" || String(r.id).startsWith("DEMO-")) return;
  const items = JSON.parse(String(r.items)) as Item[];
  const id = String(r.id), statusUrl = `${SHOP()}/th/orders/${encodeURIComponent(id)}/?key=${encodeURIComponent(String(r.key))}`;
  const jobs: Promise<void>[] = [];

  // Team
  jobs.push(sendMail({
    to: TEAM(), replyTo: String(r.customer_email),
    subject: `ออเดอร์ใหม่ #${id} · ${thb(Number(r.total))} · ${r.customer_name}`,
    html: layout(`ออเดอร์ใหม่ #${e(id)}`, `
      <p style="margin:0 0 4px"><b>${e(r.customer_name)}</b> · ${e(r.customer_email)} · ${e(r.customer_phone)}</p>
      <p style="margin:0 0 16px;color:#666;font-size:13px">ชำระแล้ว ${e(r.payment_method)} · ${new Date(String(r.updated_at)).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>
      ${itemsTable(items)}${totals(r, items)}
      <h3 style="margin:24px 0 6px;font-size:15px">ที่อยู่จัดส่ง</h3><p style="margin:0;font-size:14px;line-height:1.6">${address(r)}</p>
      ${button(`${ADMIN()}/admin`, "เปิดหน้าแอดมิน · Orders")}`),
  }));

  // Customer
  if (r.customer_email) jobs.push(sendMail({
    to: String(r.customer_email), replyTo: "support@printpromerch.com",
    subject: `ยืนยันคำสั่งซื้อ #${id} — PrintPro · Order confirmed`,
    html: layout(`ขอบคุณสำหรับคำสั่งซื้อ <span style="color:#7b2fff">#${e(id)}</span>`, `
      <p style="margin:0 0 6px">สวัสดีคุณ ${e(r.customer_name)} เราได้รับการชำระเงินเรียบร้อยแล้ว ทีมงานกำลังเตรียมสินค้าของคุณ
      สำหรับสินค้าพรีออเดอร์ เราจะจัดส่งตามกำหนดที่แจ้งไว้ในหน้าสินค้า</p>
      <p style="margin:0 0 16px;color:#666;font-size:13px">Thanks, ${e(r.customer_name)} — your payment is confirmed and we're preparing your order. Pre-order items ship on the date shown on the product page.</p>
      ${itemsTable(items)}${totals(r, items)}
      <h3 style="margin:24px 0 6px;font-size:15px">จัดส่งที่ / Ship to</h3><p style="margin:0;font-size:14px;line-height:1.6">${address(r)}</p>
      ${button(statusUrl, "ดูสถานะคำสั่งซื้อ · Track order")}
      <p style="margin:0;font-size:13px;color:#666">มีคำถาม? ตอบกลับอีเมลนี้หรือติดต่อ support@printpromerch.com · Questions? Just reply to this email.</p>`),
  }));

  // Artists — their own items only
  const byPartner = new Map<string, { email: string; name: string; items: Item[] }>();
  for (const p of partners.list(String(r.store_id)).filter((x) => x.status === "approved")) {
    const mine = items.filter((i) => i.collection && p.collections.includes(i.collection));
    if (mine.length) byPartner.set(p.id, { email: p.email, name: p.artistName, items: mine });
  }
  for (const p of byPartner.values()) jobs.push(sendMail({
    to: p.email, replyTo: "support@printpromerch.com",
    subject: `มียอดขายใหม่ในคอลเลกชันของคุณ · ${p.items.reduce((a, i) => a + i.qty, 0)} ชิ้น · New sale`,
    html: layout(`ยอดขายใหม่ของ ${e(p.name)}`, `
      <p style="margin:0 0 16px">มีลูกค้าสั่งซื้อและชำระเงินสินค้าในคอลเลกชันของคุณ · A customer just paid for items from your collection.</p>
      ${itemsTable(p.items, false)}
      ${button(`${SHOP()}/th/partner/`, "ดูยอดขายในแดชบอร์ด · View dashboard")}
      <p style="margin:0;font-size:12px;color:#888">เพื่อความเป็นส่วนตัวของลูกค้า อีเมลนี้ไม่มีข้อมูลผู้ซื้อ · Buyer details are never shared.</p>`),
  }));

  const res = await Promise.allSettled(jobs);
  res.forEach((x) => x.status === "rejected" && console.error(`[mail] order ${id}:`, (x.reason as Error).message));
}
