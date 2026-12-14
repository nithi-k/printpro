import { en, type MessageKey, type Messages } from "./en";
import { th } from "./th";
import type { Locale } from "@/lib/i18n";

export type { MessageKey, Messages };
export const messages: Record<Locale, Messages> = { en, th };

/** t("cart.title", { n: 2 }) → "CART (2)" */
export function translate(m: Messages, key: MessageKey, vars?: Record<string, string | number>): string {
  let s = m[key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
export const getT = (lang: Locale) => (key: MessageKey, vars?: Record<string, string | number>) => translate(messages[lang], key, vars);
