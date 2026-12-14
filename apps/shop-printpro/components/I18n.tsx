"use client";
import { createContext, useContext, useMemo } from "react";
import { localize, type Locale } from "@/lib/i18n";
import { messages, translate, type MessageKey } from "@/content/i18n";

const Ctx = createContext<Locale>("en");

export function I18nProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

/** In client components: const { t, lang, href } = useI18n(); */
export function useI18n() {
  const lang = useContext(Ctx);
  return useMemo(() => ({
    lang,
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate(messages[lang], key, vars),
    href: (path: string) => localize(path, lang),
  }), [lang]);
}
