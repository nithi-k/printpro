import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/commerce";
import { published } from "@/content/activities";
import { pageList } from "@/content/pages";
import { locales } from "@/lib/i18n";

// /sitemap.xml — every page in Thai and English, linked to each other (hreflang) for search engines.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXTAUTH_URL || "https://printpromerch.com").replace(/\/$/, "");
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const paths = [
    "/", "/merch-partner/", "/partner-program/", "/activities/",
    ...collections.map((c) => `/collections/${c.slug}/`),
    ...products.map((p) => `/products/${p.slug}/`),
    ...published().map((a) => `/activities/${a.slug}/`),
    ...pageList.map((p) => `/pages/${p.slug}/`),
  ];
  return paths.flatMap((path) => locales.map((lang) => ({
    url: `${base}/${lang}${path}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])) },
  })));
}
