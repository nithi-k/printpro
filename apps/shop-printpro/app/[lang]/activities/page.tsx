import Link from "next/link";
import { meta, published } from "@/content/activities";
import Photo from "@/components/Photo";
import { alternates, localize, pick, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }) {
  const lang = (await params).lang;
  const t = getT(lang);
  return { title: t("act.metaTitle"), description: t("act.metaDesc"), alternates: alternates(lang, "/activities/") };
}

export default async function Activities({ params }: { params: Promise<{ lang: Locale }> }) {
  const lang = (await params).lang;
  const t = getT(lang);
  const list = published();
  return (
    <div className="mx-auto max-w-[1100px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">{t("act.eyebrow")}</p>
      <h1 className="label text-[44px] leading-[.9] md:text-[80px]">{t("act.title")}</h1>
      <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">{t("act.intro")}</p>

      {list.length ? (
        <div className="mt-12 grid gap-x-5 gap-y-12 md:grid-cols-2">
          {list.map((a) => (
            <Link key={a.slug} href={localize(`/activities/${a.slug}/`, lang)} className="group block">
              <div className="overflow-hidden">
                <Photo src={a.cover} alt={pick(a.title, lang)} soon={t("photo.soon")} className="aspect-[16/10] w-full transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <p className="micro mt-4 font-bold text-pp-glow">{meta(a, lang)}</p>
              <p className="label mt-1 text-[22px] leading-tight group-hover:text-pp-glow">{pick(a.title, lang)}</p>
              {a.role && <p className="micro mt-1 text-white/50">{pick(a.role, lang)}</p>}
              <p className="mt-2 text-[14px] leading-relaxed text-white/65">{pick(a.summary, lang)}</p>
              {a.draft && <p className="micro mt-2 text-amber-300">{t("act.draft")}</p>}
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-12 border-t border-white/15 pt-10 text-white/60">{t("act.soon")}</p>
      )}

      <div className="mt-16 border-t border-white/15 pt-10">
        <p className="label text-[24px] md:text-[32px]">{t("act.ctaTitle")}</p>
        <p className="mt-2 text-[14px] text-white/65">{t("act.ctaText")}</p>
        <Link href={localize("/merch-partner/#quote", lang)} className="label mt-5 inline-block rounded-full bg-pp px-6 py-3 text-[13px] transition hover:brightness-110">{t("nav.getQuoteArrow")}</Link>
      </div>
    </div>
  );
}
