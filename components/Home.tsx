"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLLECTION, getProduct } from "@/lib/catalog";

const C = "/collections/rock-alarm-2027/";
const img = (slug: string) => getProduct(slug)!.image;

/* ───────── Hero slideshow (collection content → Rock Alarm 2027 artwork) ───────── */
type Slide = { href: string; src: string; pos?: string; wordmark?: boolean; label: string };
const slides: Slide[] = [
  { href: C, src: COLLECTION.keyVisual, label: "Shop Rock Alarm 2027" },
  { href: "/products/rock-alarm-fade-tee-v4/", src: img("rock-alarm-fade-tee-v4"), pos: "center 42%", wordmark: true, label: "Shop Fade Tee V4" },
  { href: "/products/saosin-fade-tee-v6/", src: img("saosin-fade-tee-v6"), pos: "center 45%", wordmark: true, label: "Shop Saosin Fade Tee V6" },
];

export function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const s = slides[i];
  return (
    <section className="relative aspect-[4/5] overflow-hidden bg-black md:aspect-[16/8.6]">
      <AnimatePresence initial={false}>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          <Link href={s.href} aria-label={s.label} className="absolute inset-0">
            <motion.img src={s.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: s.pos ?? "center" }}
              initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: "linear" }} />
          </Link>
        </motion.div>
      </AnimatePresence>
      {s.wordmark && <img src={COLLECTION.wordmarkWhite} alt="Rock Alarm Festival" className="pointer-events-none absolute bottom-6 right-14 z-10 w-[38%] max-w-[300px] drop-shadow-[0_4px_20px_rgba(0,0,0,.6)]" />}
      <button aria-label="Previous slide" onClick={() => setI((i - 1 + slides.length) % slides.length)} className="absolute left-3 top-1/2 z-10 -translate-y-1/2 p-2 text-white hover:text-pp-glow">
        <svg viewBox="0 0 24 24" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.4"><path d="M15 4 7 12l8 8" /></svg>
      </button>
      <button aria-label="Next slide" onClick={() => setI((i + 1) % slides.length)} className="absolute right-3 top-1/2 z-10 -translate-y-1/2 p-2 text-white hover:text-pp-glow">
        <svg viewBox="0 0 24 24" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.4"><path d="m9 4 8 8-8 8" /></svg>
      </button>
      <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
        {slides.map((_, k) => <button key={k} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={`h-[3px] w-8 transition ${k === i ? "bg-pp" : "bg-white/40"}`} />)}
      </div>
      <button aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)} className="absolute bottom-5 right-4 z-10 text-white">
        {paused ? "▶" : <span className="flex gap-[3px]"><i className="block h-3 w-[3px] bg-white" /><i className="block h-3 w-[3px] bg-white" /></span>}
      </button>
    </section>
  );
}

/* ───────── Scrolling text bar ───────── */
export function TextBar() {
  const [paused, setPaused] = useState(false);
  const msg = ["PRE-ORDER ROCK ALARM 2027 OPENS 25.12.2026", "FREE SHIPPING ON ORDERS OVER ฿1,500", "CLICK TO SUBSCRIBE TO OUR EMAIL FOR 10% OFF YOUR FIRST ORDER", "ALL IN ONE MERCH SOLUTION"];
  return (
    <div className="relative flex items-center overflow-hidden py-2.5">
      <div className={`marquee flex w-max whitespace-nowrap text-[20px] font-bold uppercase tracking-tight md:text-[24px] ${paused ? "paused" : ""}`}>
        {Array.from({ length: 6 }).flatMap((_, k) => msg.map((m, j) => <span key={`${k}-${j}`} className="flex items-center">{m}<span className="mx-4 text-pp">✦</span></span>))}
      </div>
      <button onClick={() => setPaused(!paused)} aria-label="Pause scrolling text" className="absolute right-0 top-0 flex h-full items-center bg-black pl-3">
        <span className="flex gap-[3px]"><i className="block h-3 w-[3px] bg-current" /><i className="block h-3 w-[3px] bg-current" /></span>
      </button>
    </div>
  );
}

/* ───────── Square tiles (2-column grid, like the reference) ───────── */
type Tile = { href: string; src: string; label: string; wordmark?: boolean };
const tiles: Tile[] = [
  { href: C, src: COLLECTION.keyVisualSquare, label: "Rock Alarm 2027" },
  { href: "/products/rock-alarm-fade-tee-v2/", src: img("rock-alarm-fade-tee-v2"), label: "Fade Tee V2", wordmark: true },
  { href: "/products/rock-alarm-black-tee-v1/", src: img("rock-alarm-black-tee-v1"), label: "Black Tee V1" },
  { href: `${C}?band=saosin`, src: img("saosin-black-tee-v5"), label: "Saosin" },
  { href: `${C}?band=suicide-silence`, src: img("suicide-silence-tee-v7"), label: "Suicide Silence" },
  { href: `${C}?band=tdwp`, src: img("the-devil-wears-prada-v9"), label: "The Devil Wears Prada" },
  { href: "/products/suicide-silence-tee-v8/", src: img("suicide-silence-tee-v8"), label: "Suicide Silence V8" },
  { href: `${C}?band=underoath`, src: img("underoath-tee-v11"), label: "Underoath" },
];

export function TileGrid() {
  return (
    <div className="grid gap-2.5 md:grid-cols-2">
      {tiles.map((t, i) => (
        <motion.div key={t.href + i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}>
          <Link href={t.href} className="group relative block aspect-square overflow-hidden bg-card">
            <img src={t.src} alt={t.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.05]" />
            {t.wordmark && <img src={COLLECTION.wordmarkWhite} alt="" className="pointer-events-none absolute bottom-6 right-6 w-[34%]" />}
            <div className="absolute inset-0 bg-pp/0 transition group-hover:bg-pp/10" />
            <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-pp px-4 py-3 transition-transform duration-300 group-hover:translate-y-0">
              <span className="label text-[14px]">SHOP {t.label}</span><span>→</span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

/* ───────── B2B banner: merch production for brands & events ───────── */
export function B2BBanner() {
  return (
    <Link href="/merch-production/" className="grain group relative mt-2.5 block overflow-hidden border border-pp/40 bg-[radial-gradient(ellipse_at_100%_0%,rgba(123,47,255,.55),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgba(116,82,162,.35),transparent_60%)] p-6 md:p-12">
      <p className="micro font-bold text-pp-glow">FOR BRANDS, ARTISTS & EVENTS</p>
      <p className="label mt-2 text-[40px] leading-[.88] md:text-[96px]">WE MAKE<br />YOUR <span className="text-pp">MERCH.</span></p>
      <p className="mt-4 max-w-[560px] text-[14px] text-white/75 md:text-[16px]">รับผลิตเมอร์ชและ OEM ครบวงจร — DTG, Silkscreen, Sublimation, Embroidery ตั้งแต่ 50 ถึง 50,000 ชิ้น หนุนหลังด้วยประสบการณ์ผลิตหมึกกว่า 70 ปี</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <span className="label rounded-full bg-pp px-6 py-3 text-[13px] transition group-hover:brightness-110">ขอใบเสนอราคา →</span>
        <span className="flex flex-wrap gap-2">{["DTG", "SCREEN", "SUBLIMATION", "EMBROIDERY", "LIVE PRINT"].map((t) => <span key={t} className="label border border-white/25 px-2 py-0.5 text-[11px]">{t}</span>)}</span>
      </div>
      <p className="label pointer-events-none absolute -bottom-6 right-4 hidden select-none text-[180px] leading-none text-white/[.04] lg:block">OEM</p>
    </Link>
  );
}
