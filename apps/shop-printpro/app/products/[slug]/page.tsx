import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { getProduct, getProducts, getSite } from "@/lib/commerce";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  return { title: p ? `${p.name} — PrintPro Shop` : "PrintPro Shop" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, all, site] = await Promise.all([getProduct(slug), getProducts(), getSite()]);
  if (!product) notFound();
  const same = all.filter((x) => x.collection === product.collection);
  const idx = same.findIndex((x) => x.slug === slug);
  const next = same[(idx + 1) % same.length] ?? product;
  const related = [...same.filter((x) => x.slug !== slug && x.band === product.band), ...same.filter((x) => x.band !== product.band)].slice(0, 4);
  return <ProductView product={product} next={next} related={related} logo={site.settings.collection_logo} freeShip={Number(site.settings.free_ship) || 0} />;
}
