import "server-only";
import type { Collection, Page, Product, Site } from "./types";
import { demoCollections, demoPage, demoProducts, demoSite } from "./demo";

/**
 * Data layer: WordPress + WooCommerce (public Store API — no secret keys needed).
 * If WP_URL is empty or WordPress is unreachable, demo data is used instead.
 * Pages are cached and refreshed every 5 minutes, or instantly when WordPress
 * calls /api/revalidate after an edit.
 */
const WP = (process.env.WP_URL || "").replace(/\/$/, "");
export const wpEnabled = Boolean(WP);
const REVALIDATE = 300;

async function get<T>(path: string): Promise<T | null> {
  if (!WP) return null;
  try {
    const res = await fetch(`${WP}${path}`, { next: { revalidate: REVALIDATE, tags: ["wp"] }, headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    return (await res.json()) as T;
  } catch (e) {
    console.warn(`[wp] ${(e as Error).message} — using demo data`);
    return null;
  }
}

const decode = (s = "") =>
  s.replace(/&#0?38;|&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/&#8220;|&#8221;/g, '"').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/* ---------- Woo Store API → shop types ---------- */
type WooTerm = { id: number; name: string; slug: string };
type WooProduct = {
  id: number; slug: string; name: string; short_description: string; description: string;
  prices: { price: string; regular_price: string; sale_price: string; currency_minor_unit: number };
  images: { src: string }[];
  tags: WooTerm[]; categories: WooTerm[];
  attributes: { taxonomy: string | null; name: string; has_variations: boolean; terms: WooTerm[] }[];
  is_in_stock: boolean; on_sale: boolean;
};

function toProduct(w: WooProduct): Product {
  const unit = 10 ** (w.prices.currency_minor_unit ?? 2);
  const price = Number(w.prices.price) / unit;
  const regular = Number(w.prices.regular_price) / unit;
  const attr = (key: string) => w.attributes.find((a) => a.taxonomy === `pa_${key}` || a.name.toLowerCase() === key);
  const size = attr("size");
  const artist = attr("artist")?.terms[0];
  const images = w.images.map((i) => i.src);
  return {
    id: w.id,
    slug: w.slug,
    name: decode(w.name),
    price,
    compareAt: w.on_sale && regular > price ? regular : undefined,
    image: images[0] || "/images/printpro-logo.png",
    images,
    badge: w.tags[0] ? decode(w.tags[0].name) : undefined,
    sizes: size?.terms.map((t) => t.name) ?? [],
    fit: attr("fit")?.terms[0]?.name,
    band: artist?.slug,
    bandName: artist ? decode(artist.name) : undefined,
    details: w.short_description,
    description: w.description,
    collection: w.categories[0]?.slug ?? "",
    inStock: w.is_in_stock,
  };
}

export async function getProducts(collection?: string): Promise<Product[]> {
  const q = collection ? `&category=${encodeURIComponent(collection)}` : "";
  const data = await get<WooProduct[]>(`/wp-json/wc/store/v1/products?per_page=100&orderby=menu_order&order=asc${q}`);
  if (!data) return collection ? demoProducts.filter((p) => p.collection === collection) : demoProducts;
  return data.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const data = await get<WooProduct[]>(`/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}`);
  if (!data) return demoProducts.find((p) => p.slug === slug) ?? null;
  return data[0] ? toProduct(data[0]) : null;
}

type WooCat = { slug: string; name: string; description: string; image: { src: string } | null; count: number; parent: number };
export async function getCollections(): Promise<Collection[]> {
  const data = await get<WooCat[]>(`/wp-json/wc/store/v1/products/categories`);
  if (!data) return demoCollections;
  return data
    .filter((c) => c.slug !== "uncategorized" && c.parent === 0)
    .map((c) => ({ slug: c.slug, name: decode(c.name), description: decode(c.description.replace(/<[^>]+>/g, "")), image: c.image?.src }));
}

export async function getCollection(slug: string) {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}

export async function getSite(): Promise<Site> {
  const data = await get<Site>(`/wp-json/printpro/v1/site`);
  if (!data) return demoSite;
  return {
    ...data,
    settings: { ...demoSite.settings, ...data.settings, collection_logo: data.settings.collection_logo || demoSite.settings.collection_logo },
    slides: data.slides.map((s) => ({ ...s, title: decode(s.title) })),
    tiles: data.tiles.map((s) => ({ ...s, title: decode(s.title) })),
    pages: data.pages.map((p) => ({ ...p, title: decode(p.title) })),
  };
}

export async function getPage(slug: string): Promise<Page | null> {
  const data = await get<{ slug: string; title: { rendered: string }; content: { rendered: string } }[]>(
    `/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=slug,title,content`
  );
  if (!data) return demoPage(slug);
  return data[0] ? { slug: data[0].slug, title: decode(data[0].title.rendered), content: data[0].content.rendered } : null;
}
