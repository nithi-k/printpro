import { alternates, pick, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";
import { program as P } from "@/content/partner-program";
import JoinPartner from "@/components/JoinPartner";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }) {
  const lang = (await params).lang;
  const t = getT(lang);
  return { title: t("pp.metaTitle"), description: t("pp.metaDesc"), alternates: alternates(lang, "/partner-program/") };
}

// Draft placeholders ("[TODO …]") are highlighted so they can't slip into launch unnoticed.
function Txt({ children }: { children: string }) {
  return <>{children.split(/(\[TODO[^\]]*\])/).map((part, i) => part.startsWith("[TODO") ? <mark key={i} className="bg-amber-300/20 px-1 text-amber-200">{part}</mark> : part)}</>;
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-white/15 pt-10">
      <h2 className="label text-[28px] leading-none md:text-[40px]">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default async function PartnerProgram({ params }: { params: Promise<{ lang: Locale }> }) {
  const lang = (await params).lang;
  const t = getT(lang);
  const p = <T,>(v: Record<Locale, T>) => pick(v, lang);
  return (
    <div className="mx-auto max-w-[1100px] space-y-16 py-8 md:space-y-20 md:py-14">
      <header>
        <p className="micro mb-2 font-bold text-pp-glow">{p(P.eyebrow)}</p>
        <h1 className="label text-[44px] leading-[.9] md:text-[80px]">{p(P.title)}</h1>
        <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">{p(P.intro)}</p>
        <a href="#join" className="label mt-7 inline-block rounded-full bg-pp px-6 py-3 text-[13px] transition hover:brightness-110">{t("pp.join")}</a>
      </header>

      <Section id="how" title={p(P.stepsTitle)}>
        <ol className="grid gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {P.steps.map((s, i) => (
            <li key={i} className="bg-coal p-5">
              <p className="label text-[40px] leading-none text-pp-glow">{String(i + 1).padStart(2, "0")}</p>
              <p className="label mt-4 text-[17px]">{p(s.title)}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/70">{p(s.text)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="roles" title={p(P.splitTitle)}>
        <div className="grid gap-8 md:grid-cols-2">
          {[P.printpro, P.artist].map((b, i) => (
            <div key={i}>
              <p className="label mb-3 text-[15px] text-pp-glow">{p(b.title)}</p>
              <ul className="space-y-2 text-[15px] text-white/80">{p(b.list).map((x) => <li key={x} className="border-b border-white/10 pb-2">{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="dashboard" title={p(P.dashTitle)}>
        <ul className="grid gap-3 sm:grid-cols-2">{p(P.dash).map((x) => <li key={x} className="border border-white/15 p-4 text-[15px] text-white/80">{x}</li>)}</ul>
      </Section>

      <Section id="terms" title={p(P.termsTitle)}>
        <p className="mb-6 max-w-[680px] text-[14px] text-white/60">{p(P.termsNote)}</p>
        <dl className="divide-y divide-white/10 border-y border-white/10">
          {P.terms.map((x, i) => (
            <div key={i} className="grid gap-1 py-4 md:grid-cols-[220px_1fr] md:gap-6">
              <dt className="label text-[14px]">{p(x.title)}</dt>
              <dd className="text-[15px] leading-relaxed text-white/75"><Txt>{p(x.text)}</Txt></dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="faq" title={p(P.faqTitle)}>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {P.faq.map((x, i) => (
            <details key={i} className="group py-4">
              <summary className="label flex cursor-pointer list-none items-center justify-between text-[14px]">{p(x.title)}<span className="text-pp-glow group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-[15px] leading-relaxed text-white/75"><Txt>{p(x.text)}</Txt></p>
            </details>
          ))}
        </div>
      </Section>

      <Section id="join" title={t("pp.applyTitle")}>
        <JoinPartner />
      </Section>
    </div>
  );
}
