import { Suspense } from "react";
import { notFound } from "next/navigation";
import CollectionView from "@/components/CollectionView";
import { getCollection, getCollections, getProducts } from "@/lib/commerce";
import { alternates, locales, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const cs = await getCollections();
  return locales.flatMap((lang) => cs.map((c) => ({ lang, slug: c.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const c = await getCollection(slug);
  const suffix = getT(lang)("meta.shopSuffix");
  return { title: c ? `${c.name} — ${suffix}` : suffix, alternates: alternates(lang, `/collections/${slug}/`) };
}

export default async function Page({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { slug } = await params;
  const [collection, products] = await Promise.all([getCollection(slug), getProducts(slug)]);
  if (!collection) notFound();
  return (
    <Suspense>
      <CollectionView collection={collection} products={products} />
    </Suspense>
  );
}
