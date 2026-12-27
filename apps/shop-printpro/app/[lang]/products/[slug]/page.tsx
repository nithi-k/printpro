import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { getProduct, getProducts, getSite } from "@/lib/commerce";
import { alternates, locales, pick, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";
import { sizeGuideFor } from "@/content/site";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const ps = await getProducts();
  return locales.flatMap((lang) => ps.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const p = await getProduct(slug);
  const suffix = getT(lang)("meta.shopSuffix");
  return {
    title: p ? `${p.name} — ${suffix}` : suffix,
    alternates: alternates(lang, `/products/${slug}/`),
    openGraph: p ? { images: [p.image] } : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const [product, all, site] = await Promise.all([getProduct(slug), getProducts(), getSite(lang)]);
  if (!product) notFound();
  const same = all.filter((x) => x.collection === product.collection);
  const idx = same.findIndex((x) => x.slug === slug);
  const next = same[(idx + 1) % same.length] ?? product;
  const related = [...same.filter((x) => x.slug !== slug && x.band === product.band), ...same.filter((x) => x.band !== product.band)].slice(0, 4);
  return (
    <ProductView product={product} next={next} related={related} logo={site.settings.collection_logo}
      freeShip={Number(site.settings.free_ship) || 0} sizeGuide={pick(sizeGuideFor(product), lang)} />
  );
}
