import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, negotiate } from "@/lib/i18n";

/**
 * Every page lives under /th/ or /en/. A URL without a language is redirected:
 * the visitor's last choice (cookie) first, otherwise their browser language.
 */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (isLocale(first)) {
    const res = NextResponse.next();
    if (req.cookies.get(LOCALE_COOKIE)?.value !== first) {
      res.cookies.set(LOCALE_COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  const lang = isLocale(saved) ? saved : negotiate(req.headers.get("accept-language"));
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "/" : pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip API routes, Next internals, images and any file with an extension (robots.txt, sitemap.xml …).
  matcher: ["/((?!api|_next|images|.*\\..*).*)"],
};
