import { notFound } from "next/navigation";
import { getPage } from "@/lib/commerce";
import { pageList } from "@/content/pages";
import { alternates, locales, type Locale } from "@/lib/i18n";

// Info pages: content/pages/<lang>/<slug>.html
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => pageList.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const p = await getPage(slug, lang);
  return { title: p ? `${p.title} — PrintPro` : "PrintPro", alternates: alternates(lang, `/pages/${slug}/`) };
}

export default async function ContentPage({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const page = await getPage(slug, lang);
  if (!page) notFound();
  return (
    <article className="max-w-[980px] py-6 md:py-8">
      <h1 className="label mb-5 text-[22px] leading-none md:text-[26px]">{page.title}</h1>
      <div className="wp-content policy" dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}
