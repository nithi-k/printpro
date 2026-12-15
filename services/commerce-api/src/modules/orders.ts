import crypto from "node:crypto";
import { evaluateCoupon } from "./coupons.ts";
import { notifyOrderPaid } from "./notify.ts";
import { db, now } from "../core/db.ts";
import { HttpError } from "../core/http.ts";
import { safeEqual } from "../core/crypto.ts";
import type { CheckoutRequest, OrderStatus, OrderView, PaymentAction, PaymentMethod } from "../../../../packages/commerce-sdk/src/types.ts";
import type { Identity } from "../core/auth.ts";
import { storeContext, type StoreContext } from "./stores.ts";
import { providerByName, providerFor, METHOD_LABEL } from "../payments/index.ts";
import { erpFor, type ErpOrder } from "../erp/index.ts";
import { shippingFee } from "../../../../packages/commerce-sdk/src/shipping.ts";

/**
 * Checkout & orders. The platform owns the order + payment; the store backend (Woo) receives
 * the order so the team sees it in WordPress, and stock is handled there.
 */
type Item = { productId: number; variationId?: number; name: string; size?: string; qty: number; price: number; image: string; collection?: string };
type Row = Record<string, string | number>;

const toView = (r: Row): OrderView => ({
  id: String(r.id), key: String(r.key), store: String(r.store_id), status: r.status as OrderStatus,
  total: Number(r.total), shipping: Number(r.shipping_fee ?? 0), discount: Number(r.discount ?? 0), coupon: String(r.coupon ?? "") || undefined,
  currency: String(r.currency), items: JSON.parse(String(r.items)),
  customer: { name: String(r.customer_name), email: String(r.customer_email), phone: String(r.customer_phone) },
  payment: { method: r.payment_method as PaymentMethod, action: JSON.parse(String(r.payment_action)) as PaymentAction },
  createdAt: String(r.created_at),
});

function nextOrderId(storeId: string, prefix: string) {
  db.prepare("INSERT INTO counters (store_id, seq) VALUES (?, 1) ON CONFLICT(store_id) DO UPDATE SET seq = seq + 1").run(storeId);
  const { seq } = db.prepare("SELECT seq FROM counters WHERE store_id = ?").get(storeId) as { seq: number };
  return `${prefix}-${String(seq).padStart(6, "0")}`;
}

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

function validate(b: CheckoutRequest) {
  const bad = (m: string) => { throw new HttpError(400, "invalid_checkout", m); };
  if (!Array.isArray(b.items) || !b.items.length) bad("Cart is empty");
  if (b.items.length > 50) bad("Too many lines");
  for (const i of b.items) if (!Number.isInteger(i.productId) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 99) bad("Bad cart line");
  if (!b.customer?.name?.trim()) bad("Name is required");
  if (!isEmail(b.customer?.email ?? "")) bad("Valid email is required");
  if (!b.customer?.phone?.trim()) bad("Phone is required");
  const s = b.shipping;
  if (!s?.line1?.trim() || !s.city?.trim() || !s.province?.trim() || !/^\d{5}$/.test(s.postcode ?? "")) bad("Complete shipping address is required");
  if (!b.payment?.method) bad("Choose a payment method");
  if (!/^https?:\/\//.test(b.returnUrl ?? "")) bad("returnUrl is required");
}

export async function checkout(storeId: string, body: CheckoutRequest, user: Identity | null): Promise<OrderView> {
  validate(body);
  const ctx = storeContext(storeId);
  const { store, company, backend } = ctx;
  const provider = providerFor(company, body.payment.method);

  // 1. Price every line from the backend — never trust prices from the browser.
  const items: Item[] = [];
  for (const line of body.items) {
    const p = await backend.productById(line.productId);
    if (!p || !p.inStock) throw new HttpError(409, "unavailable", `Product ${line.productId} is not available`);
    let variationId: number | undefined;
    if (p.variations.length) {
      const v = p.variations.find((x) => x.size.toLowerCase() === (line.size ?? "").toLowerCase());
      if (!v) throw new HttpError(409, "unavailable", `${p.name}: size ${line.size ?? "?"} is not available`);
      variationId = v.id;
    }
    items.push({ productId: p.id, variationId, name: p.name, size: line.size, qty: line.qty, price: p.price, image: p.image, collection: p.collection });
  }

  // Shipping is set per store (admin › Stores) and computed here, never by the browser.
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  // Discount code (WooCommerce coupon): checked here for a clear message, applied by WooCommerce below.
  const coupon = body.coupon?.trim() ? await evaluateCoupon(ctx, body.coupon, items, body.customer.email) : null;
  const shipping = coupon?.freeShipping ? 0 : shippingFee(store.shipping, subtotal, items.reduce((s, i) => s + i.qty, 0));

  // 2. Create the order in the store backend (Woo validates stock and computes the final total).
  const id = nextOrderId(store.id, store.orderPrefix);
  const key = crypto.randomBytes(18).toString("base64url");
  const created = await backend.createOrder({
    platformOrderId: id,
    lines: items.map((i) => ({ productId: i.productId, variationId: i.variationId, qty: i.qty })),
    customer: { name: body.customer.name.trim(), email: body.customer.email.trim(), phone: body.customer.phone.trim() },
    shipping: body.shipping, note: body.note, paymentTitle: METHOD_LABEL[body.payment.method],
    shippingFee: shipping, coupon: coupon?.code,
  });
  const discount = coupon ? created.discount || coupon.discount : 0;
  const total = created.total || subtotal - discount + shipping;

  // 3. Save, then charge with the company's gateway.
  const t = now();
  db.prepare(`INSERT INTO orders (id, store_id, key, backend_order_id, status, total, currency, items, customer_name, customer_email, customer_phone,
      customer_sub, shipping, payment_method, payment_provider, shipping_fee, coupon, discount, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, store.id, key, created.backendOrderId, total, created.currency || store.currency, JSON.stringify(items),
      body.customer.name.trim(), body.customer.email.trim().toLowerCase(), body.customer.phone.trim(), user?.sub ?? "",
      JSON.stringify(body.shipping), body.payment.method, provider.name, shipping, coupon?.code ?? "", discount, t, t);

  const returnUrl = new URL(body.returnUrl);
  returnUrl.searchParams.set("order", id);
  returnUrl.searchParams.set("key", key);
  try {
    const charge = await provider.createCharge({
      method: body.payment.method, amount: total, currency: store.currency, orderId: id,
      description: `${store.name} ${id}`, token: body.payment.token, returnUrl: returnUrl.toString(), email: body.customer.email,
    });
    db.prepare("UPDATE orders SET payment_ref = ?, payment_action = ?, updated_at = ? WHERE id = ?").run(charge.ref, JSON.stringify(charge.action), now(), id);
    await applyChargeStatus(ctx, id, charge.status, charge.ref);
  } catch (e) {
    await applyChargeStatus(ctx, id, "failed", "");
    throw e;
  }
  return getOrder(store.id, id, key);
}

/** Move an order to a new status once, and tell the backend + ERP. */
async function applyChargeStatus(ctx: StoreContext, id: string, status: OrderStatus | "pending", ref: string) {
  const r = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Row;
  if (r.status === status || r.status === "paid") return;
  if (status === "pending") return;
  db.prepare("UPDATE orders SET status = ?, payment_action = ?, updated_at = ? WHERE id = ?").run(status, JSON.stringify({ type: "none" }), now(), id);
  const backendStatus = status === "paid" ? "paid" : status === "failed" ? "failed" : "cancelled";
  try {
    await ctx.backend.setOrderStatus(String(r.backend_order_id), backendStatus, ref);
  } catch (e) {
    // Payment is already recorded here; retry the store update in the background.
    db.prepare("UPDATE orders SET backend_pending = ? WHERE id = ?").run(JSON.stringify({ status: backendStatus, ref }), id);
    console.error(`[orders] store update failed for ${id}, will retry:`, (e as Error).message);
  }
  if (status === "paid") {
    notifyOrderPaid(id).catch((e) => console.error(`[mail] order ${id}:`, (e as Error).message));
    const order: ErpOrder = {
      event: "order.paid", store: ctx.store.id, company: ctx.company.id, orderId: id, backendOrderId: String(r.backend_order_id),
      total: Number(r.total), currency: String(r.currency), paidAt: now(), paymentRef: ref || String(r.payment_ref),
      customer: { name: String(r.customer_name), email: String(r.customer_email), phone: String(r.customer_phone) },
      shipping: JSON.parse(String(r.shipping)), items: JSON.parse(String(r.items)),
    };
    const res = await erpFor(ctx.store).send(order);
    db.prepare("UPDATE orders SET erp_status = ? WHERE id = ?").run(res.ok ? `sent: ${res.message}` : `error: ${res.message}`, id);
  }
}

/** Retry store-backend updates that failed earlier (WordPress down, timeout…). */
export async function retryBackendUpdates() {
  const rows = db.prepare("SELECT id, store_id, backend_order_id, backend_pending FROM orders WHERE backend_pending <> '' LIMIT 20").all() as Row[];
  for (const r of rows) {
    const { status, ref } = JSON.parse(String(r.backend_pending)) as { status: "paid" | "failed" | "cancelled"; ref: string };
    try {
      await storeContext(String(r.store_id)).backend.setOrderStatus(String(r.backend_order_id), status, ref);
      db.prepare("UPDATE orders SET backend_pending = '' WHERE id = ?").run(r.id);
      console.log(`[orders] store update retried OK for ${r.id}`);
    } catch { /* try again next round */ }
  }
}

/** Ask the gateway for the latest status (used by the order page while it waits for PromptPay). */
export async function refreshOrder(id: string): Promise<void> {
  const r = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Row | undefined;
  if (!r || r.status !== "pending" || !r.payment_ref) return;
  const ctx = storeContext(String(r.store_id));
  const charge = await providerByName(ctx.company, String(r.payment_provider)).getCharge(String(r.payment_ref));
  await applyChargeStatus(ctx, id, charge.status, charge.ref);
}

export function getOrder(storeId: string, id: string, key: string): OrderView {
  const r = db.prepare("SELECT * FROM orders WHERE id = ? AND store_id = ?").get(id, storeId) as Row | undefined;
  if (!r || !safeEqual(String(r.key), key)) {
    throw new HttpError(404, "order_not_found", "Order not found");
  }
  return toView(r);
}

export function ordersForCustomer(storeId: string, user: Identity): OrderView[] {
  const rows = db.prepare(
    "SELECT * FROM orders WHERE store_id = ? AND (customer_sub = ? OR (? <> '' AND customer_email = ?)) ORDER BY created_at DESC LIMIT 100"
  ).all(storeId, user.sub, user.email, user.email.toLowerCase()) as Row[];
  return rows.map(toView);
}

export function orderByPaymentRef(ref: string): string | null {
  const r = db.prepare("SELECT id FROM orders WHERE payment_ref = ?").get(ref) as { id: string } | undefined;
  return r?.id ?? null;
}

export type AdminOrder = OrderView & { backendOrderId: string; paymentRef: string; erpStatus: string; shipping: unknown };
export function listOrders(filter: { store?: string; limit?: number } = {}): AdminOrder[] {
  const rows = (filter.store
    ? db.prepare("SELECT * FROM orders WHERE store_id = ? ORDER BY created_at DESC LIMIT ?").all(filter.store, filter.limit ?? 200)
    : db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT ?").all(filter.limit ?? 200)) as Row[];
  return rows.map((r) => ({ ...toView(r), backendOrderId: String(r.backend_order_id), paymentRef: String(r.payment_ref), erpStatus: String(r.erp_status), shipping: JSON.parse(String(r.shipping)) }));
}
