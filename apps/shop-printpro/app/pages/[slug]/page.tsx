import { notFound } from "next/navigation";
import { getPage, getSite } from "@/lib/commerce";

// Any page the team creates in WordPress › Pages shows up here (FAQ, shipping, size guide …).
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getSite()).pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPage((await params).slug);
  return { title: p ? `${p.title} — PrintPro` : "PrintPro" };
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <article className="max-w-[980px] py-6 md:py-8">
      <h1 className="label mb-5 text-[22px] leading-none md:text-[26px]">{page.title}</h1>
      <div className="wp-content policy" dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}
