import type { ShippingRules } from "./types.ts";

/**
 * Shipping fee — one rule shared by the Commerce API (charges it) and every shop (shows it).
 * First item `first`, each additional item `additional`; free when subtotal ≥ `freeOver` (0 = never free).
 */
export function shippingFee(rules: ShippingRules, subtotal: number, qty: number): number {
  if (qty <= 0) return 0;
  if (rules.freeOver > 0 && subtotal >= rules.freeOver) return 0;
  return rules.first + rules.additional * (qty - 1);
}
