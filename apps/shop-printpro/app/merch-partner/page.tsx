import Link from "next/link";
import { CONTACT, alsoMake, catalogue, certs, sustainability, techniques } from "@/lib/b2b";
import QuoteForm from "@/components/QuoteForm";

export const metadata = {
  title: "Merch Partner — PrintPro",
  description: "PrintPro makes merch and OEM products end to end — Silk Screen, DTG, DTF, Sublimation, Heat Transfer and Embroidery, backed by 70+ years of screen-printing ink manufacturing at Chaiyaboon Brothers Group.",
};

// Same structure as the shop's info pages: one title, then plain sections separated by a rule.
function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-white/15 pt-10">
      <h2 className="label text-[28px] leading-none md:text-[40px]">{title}</h2>
      {intro && <p className="mt-3 max-w-[680px] text-[15px] leading-relaxed text-white/70">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function MerchPartner() {
  return (
    <div className="mx-auto max-w-[1100px] space-y-16 py-8 md:space-y-20 md:py-14">
      <header>
        <p className="micro mb-2 font-bold text-pp-glow">FOR BRANDS & EVENTS</p>
        <h1 className="label text-[44px] leading-[.9] md:text-[80px]">MERCH PARTNER</h1>
        <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">
          End-to-end merch and OEM production, from 50 to 50,000 pieces — backed by 70+ years of screen-printing ink manufacturing at Chaiyaboon Brothers Group.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#quote" className="label rounded-full bg-pp px-6 py-3 text-[13px] transition hover:brightness-110">GET A QUOTE →</a>
          <a href={CONTACT.line} target="_blank" rel="noopener" className="label rounded-full border border-white/40 px-6 py-3 text-[13px] transition hover:border-pp hover:text-pp-glow">LINE PRINTPRO</a>
        </div>
      </header>

      <Section id="products" title="WHAT WE MAKE" intro="If it can be printed on, we can make it your brand's product. Custom print and embroidery on the full range.">
        <div className="space-y-12">
          {catalogue.map((c) => (
            <div key={c.t}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <p className="label text-[20px]">{c.t} <span className="text-white/40">· {c.items.length}</span></p>
                <p className="text-[13px] text-white/55">{c.d}</p>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
                {c.items.map((i) => (
                  <figure key={i.name}>
                    <div className="overflow-hidden bg-[#e4e4e7]">
                      <img src={i.image} alt={i.name} loading="lazy" className="aspect-square w-full object-cover transition duration-500 hover:scale-[1.04]" />
                    </div>
                    <figcaption className="label mt-2 text-[13px]">{i.name}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
          <p className="text-[13px] text-white/55"><span className="label text-white/80">ALSO:</span> {alsoMake.join(" · ")}</p>
        </div>
      </Section>

      <Section id="techniques" title="PRINT TECHNIQUES">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {techniques.map((t) => (
            <div key={t.t}>
              {t.image ? (
                <img src={t.image} alt={t.t} className="aspect-[4/5] w-full bg-card object-cover" />
              ) : (
                <div className="grid aspect-[4/5] w-full place-items-center bg-[linear-gradient(180deg,#ececef,#d6d6db)]" aria-hidden>
                  <span className="micro font-bold text-black/25">PHOTO COMING SOON</span>
                </div>
              )}
              <p className="label mt-3 text-[16px] leading-tight">{t.t}</p>
              <p className="micro mt-1 font-bold text-pp-glow">{t.best}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-white/65">{t.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Link href="/collections/rock-alarm-2027/" className="group relative block overflow-hidden border border-white/10">
        <img src="/images/ra27-keyvisual.jpg" alt="Rock Alarm Festival 2027" className="aspect-[16/7] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.9),rgba(0,0,0,.2)_60%,transparent)]" />
        <div className="absolute inset-y-0 left-0 flex max-w-[520px] flex-col justify-center p-6 md:p-10">
          <p className="micro font-bold text-pp-glow">NOW ON PRINTPRO SHOP</p>
          <p className="label mt-1 text-[28px] leading-none md:text-[44px]">ROCK ALARM 2027</p>
          <p className="mt-3 text-[13px] text-white/75 md:text-[14px]">The official festival merch collection on the PrintPro shop — pre-order opens 25.12.2026.</p>
          <span className="label mt-5 text-[12px] underline underline-offset-4 group-hover:text-pp-glow">SHOP THE COLLECTION →</span>
        </div>
      </Link>

      <Section id="sustainability" title="SUSTAINABILITY">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {sustainability.map((s) => (
            <div key={s.t}>
              <p className="label text-[16px]">{s.t}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/65">{s.d}</p>
            </div>
          ))}
        </div>
        <p className="micro mt-10 font-bold text-white/50">STANDARDS OUR INKS AND MATERIALS MEET</p>
        <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
          {certs.map((c) => (
            <div key={c.name} className="flex flex-col items-center justify-center gap-2 bg-black px-3 py-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-pp-glow/70 text-pp-glow">
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current" strokeWidth="2"><path d="M4 12.5l5 5L20 6.5" /></svg>
              </span>
              <span className="label text-[16px] normal-case leading-none">{c.name}</span>
              <span className="text-[11px] leading-snug text-white/55">{c.scope}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="quote" title="GET A QUOTE" intro="Tell us about the job, quantity and deadline — our team will get back to you with a quote.">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-1 text-[14px]">
            <a href={`mailto:${CONTACT.email}`} className="block hover:text-pp-glow">{CONTACT.email}</a>
            <a href={CONTACT.line} target="_blank" rel="noopener" className="block hover:text-pp-glow">LINE: PrintPro →</a>
          </div>
          <QuoteForm />
        </div>
      </Section>
    </div>
  );
}
