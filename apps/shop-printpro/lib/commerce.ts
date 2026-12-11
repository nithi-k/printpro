import "server-only";
import { createCommerceClient, CommerceError, type CommerceClient } from "@cbg/commerce-sdk";
import type { Collection, Page, Product, Site, StoreConfig } from "./types";
import { demoCollections, demoPage, demoProducts, demoSite } from "./demo";

/**
 * Data layer: everything goes through the CBG Commerce API (never straight to WooCommerce).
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

export async function getSite(): Promise<Site> {
  const data = await load("site", (c) => c.site(), () => null);
  if (!data) return { ...demoSite, checkoutUrl: cached ? "/checkout/" : null };
  return {
    ...data,
    settings: { ...demoSite.settings, ...data.settings, collection_logo: data.settings.collection_logo || demoSite.settings.collection_logo },
    checkoutUrl: "/checkout/",
  };
}

export const getPage = (slug: string): Promise<Page | null> => or404(load("page", (c) => c.page(slug), () => demoPage(slug)));

export const getStoreConfig = (): Promise<StoreConfig | null> => load("config", (c) => c.config(), () => null);
