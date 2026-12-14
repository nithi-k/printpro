import Link from "next/link";
import { notFound } from "next/navigation";
import { meta, published } from "@/content/activities";
import Photo from "@/components/Photo";
import { alternates, localize, locales, pick, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";

export function generateStaticParams() {
  return locales.flatMap((lang) => published().map((a) => ({ lang, slug: a.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const a = published().find((x) => x.slug === slug);
  return a ? { title: `${pick(a.title, lang)} — PrintPro`, description: pick(a.summary, lang), alternates: alternates(lang, `/activities/${slug}/`) } : {};
}

export default async function ActivityPage({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const t = getT(lang);
  const a = published().find((x) => x.slug === slug);
  if (!a) notFound();
  const title = pick(a.title, lang);
  return (
    <article className="mx-auto max-w-[1100px] py-8 md:py-14">
      <Link href={localize("/activities/", lang)} className="micro font-bold text-white/50 hover:text-pp-glow">{t("act.all")}</Link>
      <p className="micro mt-6 font-bold text-pp-glow">{meta(a, lang)}</p>
      <h1 className="label mt-2 text-[40px] leading-[.92] md:text-[68px]">{title}</h1>
      {a.role && <p className="micro mt-2 text-white/55">{pick(a.role, lang)}</p>}
      {a.draft && <p className="micro mt-2 text-amber-300">{t("act.draft")}</p>}

      <Photo src={a.cover} alt={title} soon={t("photo.soon")} className="mt-8 aspect-[16/9] w-full" />

      {a.video && (
        <div className="mt-6 flex justify-center bg-card">
          <video src={a.video.src} poster={a.video.poster} controls playsInline muted autoPlay loop preload="metadata" className="max-h-[80vh] w-auto max-w-full" />
        </div>
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_260px]">
        <div className="space-y-4 text-[15px] leading-relaxed text-white/75">
          {(a.body?.length ? a.body : [a.summary]).map((p, i) => <p key={i}>{pick(p, lang)}</p>)}
        </div>
        {a.tags?.length ? (
          <div>
            <p className="micro mb-3 font-bold text-white/50">{t("act.whatWeDid")}</p>
            <div className="flex flex-wrap gap-2">
              {a.tags.map((tag, i) => <span key={i} className="label border border-white/30 px-3 py-1 text-[12px]">{pick(tag, lang)}</span>)}
            </div>
          </div>
        ) : null}
      </div>

      {a.gallery?.length ? (
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3">
          {a.gallery.map((src) => <Photo key={src} src={src} alt={title} soon={t("photo.soon")} className="aspect-square w-full" />)}
        </div>
      ) : null}

      <div className="mt-16 border-t border-white/15 pt-10">
        <Link href={localize("/merch-partner/#quote", lang)} className="label inline-block rounded-full bg-pp px-6 py-3 text-[13px] transition hover:brightness-110">{t("act.bringUs")}</Link>
      </div>
    </article>
  );
}
