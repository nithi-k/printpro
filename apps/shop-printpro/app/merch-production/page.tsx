import Link from "next/link";
import { CONTACT, audiences, catalogue, certs, extraTechniques, reasons, stats, steps, sustainability, techniques } from "@/lib/b2b";
import QuoteForm from "@/components/QuoteForm";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "รับผลิต Merch · OEM — PrintPro",
  description: "PrintPro รับผลิตสินค้าเมอร์ชและ OEM ครบวงจร — DTG, Silkscreen, Sublimation, Embroidery ต่อยอดจากประสบการณ์ผลิตหมึกสกรีนกว่า 70 ปีของ Chaiyaboon Brothers Group",
};

function Head({ id, eyebrow, title }: { id?: string; eyebrow: string; title: React.ReactNode }) {
  return (
    <div id={id} className="mb-8 scroll-mt-20">
      <p className="micro mb-2 font-bold text-pp-glow">{eyebrow}</p>
      <h2 className="label text-[34px] leading-[.95] md:text-[54px]">{title}</h2>
    </div>
  );
}

export default function MerchProduction() {
  return (
    <div className="space-y-24 pb-8 md:space-y-32">
      {/* HERO */}
      <section className="relative -mx-4 overflow-hidden px-4 pb-14 pt-16 lg:-mx-5 lg:px-5 md:pt-24">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[620px] w-[620px] rounded-full bg-pp/35 blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-40 left-1/4 h-[420px] w-[420px] rounded-full bg-pp-soft/30 blur-[120px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-black" />
        <div className="relative">
          <p className="micro mb-4 font-bold text-pp-glow">MERCH PRODUCTION · OEM · FOR BRANDS & EVENTS</p>
          <h1 className="label text-[52px] leading-[.86] md:text-[118px]">
            ALL IN ONE<br /><span className="text-pp">MERCH</span> SOLUTION.
          </h1>
          <p className="mt-6 max-w-[640px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">
            ผลิตสินค้าเมอร์ชและรับผลิต OEM ครบวงจร — DTG, Silkscreen, Sublimation และ Embroidery ต่อยอดจากประสบการณ์ผลิตหมึกสกรีนกว่า 70 ปี ดูแลครบในที่เดียว ตั้งแต่สูตรหมึกจนถึงสินค้าสำเร็จรูปพร้อมส่งถึงคุณ
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#quote" className="label rounded-full bg-pp px-7 py-3.5 text-[13px] shadow-[0_8px_30px_rgba(123,47,255,.45)] transition hover:brightness-110">ขอใบเสนอราคา</a>
            <a href={CONTACT.line} target="_blank" rel="noopener" className="label rounded-full border border-white/40 px-7 py-3.5 text-[13px] transition hover:border-pp hover:text-pp-glow">แอด LINE PrintPro</a>
          </div>
        </div>
        <div className="relative mt-14 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="bg-black p-5 md:p-6">
              <p className="label text-[34px] text-pp-glow md:text-[44px]">{s.n}</p>
              <p className="mt-1 text-[12px] text-white/60">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section>
        <Head eyebrow="WHO WE WORK WITH" title={<>ใครทำงาน<br />กับเรา</>} />
        <div className="grid gap-3 md:grid-cols-3">
          {audiences.map((a, i) => (
            <Reveal key={a.t} delay={i * 0.08}>
              <div className="group h-full border border-white/10 bg-card p-6 transition hover:border-pp">
                <p className="label text-[20px] transition group-hover:text-pp-glow">{a.t}</p>
                <p className="mt-3 text-[14px] leading-relaxed text-white/65">{a.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section>
        <Head id="process" eyebrow="END-TO-END" title={<>จากสูตรหมึก<br />ถึงสินค้าสำเร็จรูป</>} />
        <p className="-mt-3 mb-8 max-w-[680px] text-[15px] leading-relaxed text-white/65">เราผลิตหมึกเอง จึงควบคุมได้ตั้งแต่ความแม่นยำของสี ความทนต่อการซัก มาตรฐานด้านสิ่งแวดล้อม ไปจนถึงต้นทุน</p>
        <ol className="grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.t} className="relative bg-black p-6">
              <span className="label text-[64px] leading-none text-pp/30">{String(i + 1).padStart(2, "0")}</span>
              <p className="label mt-2 text-[17px]">{s.t}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-white/60">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* TECHNIQUES */}
      <section>
        <Head id="techniques" eyebrow="PRINT TECHNIQUES" title={<>3 เทคโนโลยี<br />ต่อยอดได้ไม่จำกัด</>} />
        <div className="grid gap-3 lg:grid-cols-3">
          {techniques.map((t, i) => (
            <Reveal key={t.t} delay={i * 0.08}>
              <div className="h-full overflow-hidden border border-white/10 bg-card">
                <div className="grain relative bg-[linear-gradient(135deg,#7b2fff,#3b1680_60%,#000)] p-6">
                  <p className="micro font-bold text-white/70">{t.k}</p>
                  <p className="label text-[44px] leading-none">{t.t}</p>
                </div>
                <div className="space-y-4 p-6">
                  {t.items.map(([h, d]) => (
                    <div key={h}>
                      <p className="label text-[15px] text-pp-glow">{h}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/65">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="micro self-center font-bold text-white/50">+ ALSO:</span>
          {extraTechniques.map((e) => <span key={e} className="label rounded-full border border-white/25 px-3 py-1 text-[12px]">{e}</span>)}
        </div>
      </section>

      {/* WHAT WE PRODUCE */}
      <section>
        <Head id="products" eyebrow="WHAT WE PRODUCE" title={<>พิมพ์ได้<br />เราก็ผลิตให้ได้</>} />
        <div className="grid gap-3 lg:grid-cols-3">
          {catalogue.map((c) => (
            <div key={c.t} className="border border-white/10 p-6">
              <div className="mb-4 flex items-baseline justify-between">
                <p className="label text-[24px]">{c.t}</p>
                <p className="text-[12px] text-white/50">{c.h}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {c.items.map((i) => <span key={i} className="rounded-full bg-white/[.06] px-2.5 py-1 text-[12px] text-white/80 transition hover:bg-pp/30">{i}</span>)}
              </div>
            </div>
          ))}
        </div>
        <p className="micro mt-3 opacity-50">ไม่เห็นสินค้าที่ต้องการ? ถ้าสินค้านั้นรองรับงานพิมพ์ เราพร้อมทำให้เป็นสินค้าของแบรนด์คุณ</p>
      </section>

      {/* CASE: ROCK ALARM */}
      <section>
        <Link href="/collections/rock-alarm-2027/" className="group relative block overflow-hidden border border-white/10">
          <img src="/images/ra27-keyvisual.jpg" alt="Rock Alarm Festival 2027" className="aspect-[16/7] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.9),rgba(0,0,0,.2)_60%,transparent)]" />
          <div className="absolute inset-y-0 left-0 flex max-w-[520px] flex-col justify-center p-6 md:p-10">
            <p className="micro font-bold text-pp-glow">NOW ON PRINTPRO SHOP</p>
            <p className="label mt-1 text-[28px] leading-none md:text-[44px]">ROCK ALARM 2027</p>
            <p className="mt-3 text-[13px] text-white/75 md:text-[14px]">คอลเลกชันเมอร์ชเทศกาลบนร้านออนไลน์ของ PrintPro — เปิดพรีออเดอร์ 25.12.2026</p>
            <span className="label mt-5 text-[12px] underline underline-offset-4 group-hover:text-pp-glow">SHOP THE COLLECTION →</span>
          </div>
        </Link>
      </section>

      {/* SUSTAINABILITY */}
      <section>
        <Head id="sustainability" eyebrow="SUSTAINABILITY" title={<>ผลิตเมอร์ช<br />โดยใส่ใจสิ่งแวดล้อม</>} />
        <div className="grid gap-3 md:grid-cols-2">
          {sustainability.map((s) => (
            <div key={s.t} className="border border-white/10 bg-card p-6">
              <p className="label text-[17px]">{s.t}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-white/65">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {certs.map((c) => <span key={c} className="label border border-pp/60 px-3 py-1 text-[12px] text-pp-glow">{c}</span>)}
        </div>
      </section>

      {/* WHY */}
      <section>
        <Head eyebrow="WHY PRINTPRO" title={<>5 เหตุผล<br />ที่แบรนด์เลือกเรา</>} />
        <div className="divide-y divide-white/10 border-y border-white/10">
          {reasons.map((r, i) => (
            <div key={r.t} className="group grid gap-2 py-5 md:grid-cols-[80px_1fr_1.4fr] md:items-baseline">
              <span className="label text-[28px] text-pp transition group-hover:text-pp-glow">{String(i + 1).padStart(2, "0")}</span>
              <p className="label text-[18px]">{r.t}</p>
              <p className="text-[14px] leading-relaxed text-white/65">{r.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* QUOTE */}
      <section id="quote" className="scroll-mt-20">
        <div className="grain relative overflow-hidden border border-pp/40 bg-[radial-gradient(ellipse_at_0%_0%,rgba(123,47,255,.35),transparent_60%)] p-6 md:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="micro mb-2 font-bold text-pp-glow">GET A QUOTE</p>
              <h2 className="label text-[36px] leading-[.95] md:text-[54px]">เปลี่ยนไอเดีย<br />ให้เป็นสินค้าจริง</h2>
              <ol className="mt-6 space-y-3 text-[14px] text-white/75">
                <li><span className="label mr-2 text-pp-glow">01</span>คุยความต้องการ ระยะเวลา และจำนวน</li>
                <li><span className="label mr-2 text-pp-glow">02</span>เยี่ยมชมโรงงานและดูตัวอย่างงานผลิตจริง</li>
                <li><span className="label mr-2 text-pp-glow">03</span>รับใบเสนอราคาอย่างเป็นทางการหลังยืนยันรายละเอียด</li>
              </ol>
              <div className="mt-8 space-y-1 text-[14px]">
                <a href={`mailto:${CONTACT.email}`} className="block hover:text-pp-glow">{CONTACT.email}</a>
                <a href={CONTACT.line} target="_blank" rel="noopener" className="block hover:text-pp-glow">LINE: PrintPro →</a>
              </div>
            </div>
            <QuoteForm />
          </div>
        </div>
      </section>
    </div>
  );
}
