import "server-only";
import { createCommerceClient, CommerceError, type CommerceClient } from "@cbg/commerce-sdk";
import type { Collection, Page, Product, Site, StoreConfig } from "./types";
import { demoCollections, demoProducts } from "./demo";
import fs from "node:fs/promises";
import path from "node:path";
import * as content from "@/content/site";
import { pageList } from "@/content/pages";
import { isLocale, localize, pick, type Locale } from "./i18n";

/**
 * Data layer: products & collections come from the CBG Commerce API (WooCommerce behind it).
 * Site content lives in code: content/site.ts (slides, tiles, texts), content/pages/ (info pages,
 * one HTML file per language) and content/i18n/ (website words in Thai and English).
 * This shop is store COMMERCE_STORE_ID; company info + payment come from the platform.
 * If the API is not running, demo data is shown so the site still works.
 * Pages are cached 5 minutes, or refreshed instantly when WordPress calls /api/revalidate.
 */
const API = (process.env.COMMERCE_API_URL || "").replace(/\/$/, "");
export const STORE_ID = process.env.COMMERCE_STORE_ID || "printpro";
export const commerceEnabled = Boolean(API);

const cached = API ? createCommerceClient({ baseUrl: API, store: STORE_ID, fetchInit: { next: { revalidate: 300, tags: ["wp"] } } }) : null;

/** Uncached client, optionally acting as a logged-in customer. Server only. */
export function client(token?: string): CommerceClient {
  if (!API) throw new CommerceError(503, "not_configured", "Commerce API is not configured (COMMERCE_API_URL)");
  return createCommerceClient({ baseUrl: API, store: STORE_ID, token });
}

async function load<T>(what: string, fn: (c: CommerceClient) => Promise<T>, fallback: () => T): Promise<T> {
  if (!cached) return fallback();
  try {
    return await fn(cached);
  } catch (e) {
    if (e instanceof CommerceError && e.status === 404) throw e;
    console.warn(`[commerce] ${what}: ${(e as Error).message} — using demo data`);
    return fallback();
  }
}
const or404 = async <T>(p: Promise<T>): Promise<T | null> => {
  try { return await p; } catch (e) { if (e instanceof CommerceError && e.status === 404) return null; throw e; }
};

export const getProducts = (collection?: string): Promise<Product[]> =>
  load("products", (c) => c.products(collection), () => (collection ? demoProducts.filter((p) => p.collection === collection) : demoProducts));

export const getProduct = (slug: string): Promise<Product | null> =>
  or404(load("product", (c) => c.product(slug), () => demoProducts.find((p) => p.slug === slug) ?? null));

export const getCollections = (): Promise<Collection[]> => load("collections", (c) => c.collections(), () => demoCollections);

export async function getCollection(slug: string) {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}

export async function getSite(lang: Locale): Promise<Site> {
  // Free-shipping threshold comes from the store's shipping rules (admin › Stores), so the cart bar
  // always matches what checkout charges.
  const config = await getStoreConfig();
  const freeOver = config?.shipping.freeOver;
  const settings = { ...content.settings, ...content.settingsText[lang] };
  const link = (c: (typeof content.slides)[number]) => ({ ...c, link: c.link ? localize(c.link, lang) : c.link });
  return {
    settings: {
      ...settings,
      topbar_link: localize(settings.topbar_link || "/", lang),
      ...(freeOver === undefined ? {} : { free_ship: String(freeOver) }),
    },
    slides: content.slides.map(link),
    tiles: content.tiles.map(link),
    pages: pageList.map(({ slug, title }) => ({ slug, title: pick(title, lang) })),
    checkoutUrl: cached ? localize("/checkout/", lang) : null,
  };
}

/** Info page in one language: content/pages/<lang>/<slug>.html (falls back to English). */
export async function getPage(slug: string, lang: Locale): Promise<Page | null> {
  const entry = pageList.find((x) => x.slug === slug);
  if (!entry || !/^[a-z0-9-]+$/.test(slug) || !isLocale(lang)) return null;
  const dir = path.join(process.cwd(), "content", "pages");
  const read = (l: Locale) => fs.readFile(path.join(dir, l, `${slug}.html`), "utf8");
  let html = await read(lang).catch(() => read("en")).catch(() => "");
  // Links written without a language ("/pages/x/") get the page's language.
  html = html.replace(/href="(\/[^"]*)"/g, (_, h: string) => `href="${localize(h, lang)}"`);
  return { slug, title: pick(entry.title, lang), content: html };
}

export const getStoreConfig = (): Promise<StoreConfig | null> => load("config", (c) => c.config(), () => null);
