import { HttpError } from "../core/http.ts";
import type { Coupon } from "../adapters/types.ts";
import type { StoreContext } from "./stores.ts";

/**
 * Discount coupons live in WooCommerce (Marketing › Coupons) so the team manages them there:
 * % off, fixed amount off the cart, fixed amount per item, free shipping, expiry, usage limits,
 * minimum/maximum spend, product/collection (category) restrictions, allowed emails.
 * This computes the discount for the cart preview; WooCommerce re-checks and applies it when the order is created.
 */
export type CouponLine = { productId: number; qty: number; price: number; collection?: string };
export type CouponResult = { code: string; discount: number; freeShipping: boolean };

const fail = (error: string, message: string) => { throw new HttpError(409, error, message); };

export async function evaluateCoupon(ctx: StoreContext, codeIn: string, lines: CouponLine[], email?: string): Promise<CouponResult> {
  const code = codeIn.trim();
  if (!code) fail("coupon_not_found", "Enter a discount code");
  const c = await ctx.backend.coupon(code);
  if (!c) return fail("coupon_not_found", "This discount code doesn't exist");
  if (c.expires && Date.parse(c.expires) < Date.now()) fail("coupon_expired", "This discount code has expired");
  if (c.usageLimit !== null && c.usageLimit > 0 && c.usageCount >= c.usageLimit) fail("coupon_used_up", "This discount code has been fully used");
  if (email && c.emails.length && !c.emails.some((e) => matchEmail(e, email.toLowerCase()))) fail("coupon_email", "This discount code isn't valid for your email");

  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  if (c.minSpend && subtotal < c.minSpend) fail("coupon_min_spend", `Spend at least ฿${c.minSpend.toLocaleString()} to use this code`);
  if (c.maxSpend && subtotal > c.maxSpend) fail("coupon_max_spend", `This code is for orders up to ฿${c.maxSpend.toLocaleString()}`);

  const eligible = lines.filter((l) => applies(c, l));
  if (!eligible.length && c.type !== "fixed_cart") fail("coupon_not_applicable", "This discount code doesn't apply to the items in your cart");
  if (!eligible.length && (c.productIds.length || c.collections.length)) fail("coupon_not_applicable", "This discount code doesn't apply to the items in your cart");
  const base = eligible.reduce((a, l) => a + l.price * l.qty, 0);
  const discount =
    c.type === "percent" ? (base * c.amount) / 100
    : c.type === "fixed_product" ? eligible.reduce((a, l) => a + Math.min(c.amount, l.price) * l.qty, 0)
    : Math.min(c.amount, base);
  return { code: c.code, discount: Math.round(Math.min(discount, subtotal) * 100) / 100, freeShipping: c.freeShipping };
}

function applies(c: Coupon, l: CouponLine) {
  if (c.excludedProductIds.includes(l.productId)) return false;
  if (l.collection && c.excludedCollections.includes(l.collection)) return false;
  const limited = c.productIds.length || c.collections.length;
  if (!limited) return true;
  return c.productIds.includes(l.productId) || Boolean(l.collection && c.collections.includes(l.collection));
}
const matchEmail = (rule: string, email: string) =>
  rule.includes("*") ? new RegExp("^" + rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$").test(email) : rule === email;
