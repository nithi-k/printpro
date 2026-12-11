import { Suspense } from "react";
import { notFound } from "next/navigation";
import CollectionView from "@/components/CollectionView";
import { getCollection, getCollections, getProducts, getSite } from "@/lib/commerce";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCollection((await params).slug);
  return { title: c ? `${c.name} — PrintPro Shop` : "PrintPro Shop" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [collection, products, site] = await Promise.all([getCollection(slug), getProducts(slug), getSite()]);
  if (!collection) notFound();
  return (
    <Suspense>
      <CollectionView collection={collection} products={products} settings={site.settings} />
    </Suspense>
  );
}
