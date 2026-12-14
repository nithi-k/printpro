/**
 * Languages. URLs always carry the language: /th/... and /en/... (good for SEO: each page is
 * indexable in both languages, linked with hreflang). A visit without it (e.g. printpromerch.com/)
 * is redirected by middleware.ts: the visitor's last choice (cookie), else the browser language.
 */
export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
/** Used when the browser asks for neither Thai nor English. */
export const fallbackLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const localeNames: Record<Locale, string> = { th: "ไทย", en: "English" };

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (locales as readonly string[]).includes(v);

/** Text in both languages. Content files use either a plain string (same in both) or { th, en }. */
export type L<T = string> = Record<Locale, T>;
export type Text = string | L;
export function pick<T>(v: T | L<T>, lang: Locale): T {
  return v && typeof v === "object" && !Array.isArray(v) && "th" in v && "en" in v ? (v as L<T>)[lang] : (v as T);
}

/** "/products/x/" → "/th/products/x/". Leaves external, API, asset and already-prefixed links alone. */
export function localize(path: string, lang: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//") || /^\/(api|images|_next)(\/|$)/.test(path)) return path;
  if (locales.some((l) => path === `/${l}` || path.startsWith(`/${l}/`) || path.startsWith(`/${l}?`))) return path;
  return `/${lang}${path === "/" ? "/" : path}`;
}
/** Same page in another language. */
export function switchLocale(pathname: string, to: Locale): string {
  const rest = pathname.replace(/^\/(th|en)(?=\/|$)/, "");
  return `/${to}${rest || "/"}`;
}

/** Best language from an Accept-Language header. */
export function negotiate(header: string | null): Locale {
  const prefs = (header || "")
    .split(",")
    .map((p) => { const [tag, q] = p.trim().split(";q="); return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 }; })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of prefs) { const base = tag.split("-")[0]; if (isLocale(base)) return base; }
  return fallbackLocale;
}

/** SEO: canonical + hreflang links for a path without language, e.g. "/products/x/". */
export function alternates(lang: Locale, path: string) {
  return {
    canonical: `/${lang}${path}`,
    languages: { th: `/th${path}`, en: `/en${path}`, "x-default": path },
  };
}

/** Dates in the visitor's language (Thai shows the Buddhist year). */
export const dateLocale = (lang: Locale) => (lang === "th" ? "th-TH" : "en-GB");
