"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Card } from "@/lib/types";
import { useI18n } from "./I18n";

/* Home content (slides, tiles, marquee) is edited in content/site.ts. */

/* ───────── Hero slideshow ───────── */
export function HeroSlider({ slides, logo }: { slides: Card[]; logo: string }) {
  const list = slides.filter((s) => s.image);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const { t, href } = useI18n();
  useEffect(() => {
    if (paused || list.length < 2) return;
    const t = setTimeout(() => setI((n) => (n + 1) % list.length), 6000);
    return () => clearTimeout(t);
  }, [i, paused, list.length]);
  if (!list.length) return null;
  const s = list[i % list.length];
  return (
    <section className="relative aspect-[4/5] overflow-hidden bg-black md:aspect-[16/8.6]">
      <AnimatePresence initial={false}>
        <motion.div key={s.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          {s.comingSoon ? (
            <Link href={s.link || href("/")} aria-label={s.title} className="group absolute inset-0 flex flex-col md:flex-row-reverse">
              {/* blurred copy fills the frame; the full square image sits on top, uncropped */}
              <img src={s.image!} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
              <div className="relative aspect-square w-full shrink-0 md:h-full md:w-auto">
                <motion.img src={s.image!} alt={s.title} className="h-full w-full object-contain" initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }} />
              </div>
              <div className="relative flex min-w-0 flex-1 flex-col items-center justify-center px-5 pb-2 text-center md:items-start md:px-[4%] md:text-left">
                <p className="micro hidden font-bold text-pp-glow md:block">{t("home.soonEyebrow")}</p>
                <p className="label text-[40px] leading-[.85] md:mt-3 md:text-[clamp(44px,6vw,96px)]">{t("home.soonTitle")}</p>
                <p className="mt-1.5 text-[12px] text-white/75 md:mt-4 md:text-[17px]">{t("home.soonText")}</p>
                <span className="label mt-6 hidden rounded-full bg-pp px-6 py-3 text-[13px] transition group-hover:brightness-110 md:inline-block">{t("home.soonCta")}</span>
              </div>
            </Link>
          ) : (
          <Link href={s.link || href("/")} aria-label={s.title} className="absolute inset-0">
            <motion.img src={s.image!} alt={s.title} className="h-full w-full object-cover" style={{ objectPosition: s.position || "center" }}
              initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: "linear" }} />
          </Link>
          )}
        </motion.div>
      </AnimatePresence>
      {s.wordmark && logo && <img src={logo} alt="" className="pointer-events-none absolute bottom-6 right-14 z-10 w-[38%] max-w-[300px] drop-shadow-[0_4px_20px_rgba(0,0,0,.6)]" />}
      {list.length > 1 && (
        <>
          <button aria-label={t("home.prevSlide")} onClick={() => setI((i - 1 + list.length) % list.length)} className="absolute left-3 top-1/2 z-10 -translate-y-1/2 p-2 text-white hover:text-pp-glow">
            <svg viewBox="0 0 24 24" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.4"><path d="M15 4 7 12l8 8" /></svg>
          </button>
          <button aria-label={t("home.nextSlide")} onClick={() => setI((i + 1) % list.length)} className="absolute right-3 top-1/2 z-10 -translate-y-1/2 p-2 text-white hover:text-pp-glow">
            <svg viewBox="0 0 24 24" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.4"><path d="m9 4 8 8-8 8" /></svg>
          </button>
          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {list.map((x, k) => <button key={x.id} aria-label={t("home.slide", { n: k + 1 })} onClick={() => setI(k)} className={`h-[3px] w-8 transition ${k === i % list.length ? "bg-pp" : "bg-white/40"}`} />)}
          </div>
          <button aria-label={paused ? t("home.play") : t("home.pause")} onClick={() => setPaused(!paused)} className="absolute bottom-5 right-4 z-10 text-white">
            {paused ? "▶" : <span className="flex gap-[3px]"><i className="block h-3 w-[3px] bg-white" /><i className="block h-3 w-[3px] bg-white" /></span>}
          </button>
        </>
      )}
    </section>
  );
}

/* ───────── Scrolling text bar ───────── */
export function TextBar({ text }: { text: string }) {
  const [paused, setPaused] = useState(false);
  const { t } = useI18n();
  const msg = text.split("\n").map((m) => m.trim()).filter(Boolean);
  if (!msg.length) return null;
  return (
    <div className="relative my-2.5 flex items-center overflow-hidden border-y border-white/10 py-2 md:my-0 md:border-0 md:py-2.5">
      <div className={`marquee flex w-max whitespace-nowrap text-[13px] font-semibold uppercase tracking-wide text-white/85 md:text-[24px] md:font-bold md:tracking-tight md:text-white ${paused ? "paused" : ""}`}>
        {Array.from({ length: 6 }).flatMap((_, k) => msg.map((m, j) => <span key={`${k}-${j}`} className="flex items-center">{m}<span className="mx-5 text-[10px] text-pp md:mx-4 md:text-[1em]">✦</span></span>))}
      </div>
      <button onClick={() => setPaused(!paused)} aria-label={t("home.pauseText")} className="absolute right-0 top-0 hidden h-full items-center bg-black pl-3 md:flex">
        <span className="flex gap-[3px]"><i className="block h-3 w-[3px] bg-current" /><i className="block h-3 w-[3px] bg-current" /></span>
      </button>
    </div>
  );
}

/* ───────── Square tiles (2-column grid) ───────── */
export function TileGrid({ tiles, logo }: { tiles: Card[]; logo: string }) {
  const { t: tr, href } = useI18n();
  return (
    <div className="grid gap-2.5 md:grid-cols-2">
      {tiles.filter((t) => t.image).map((t, i) => (
        <motion.div key={t.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}>
          <Link href={t.link || href("/")} className="group relative block aspect-square overflow-hidden bg-card">
            <img src={t.image!} alt={t.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.05]" style={{ objectPosition: t.position || "center" }} />
            {t.wordmark && logo && <img src={logo} alt="" className="pointer-events-none absolute bottom-6 right-6 w-[34%]" />}
            <div className="absolute inset-0 bg-pp/0 transition group-hover:bg-pp/10" />
            <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-pp px-4 py-3 transition-transform duration-300 group-hover:translate-y-0">
              <span className="label text-[14px]">{tr("home.shopTile", { title: t.title })}</span><span>→</span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

/* ───────── B2B banner: merch production for brands & events ───────── */
export function B2BBanner() {
  const { t, href } = useI18n();
  return (
    <Link href={href("/merch-partner/")} className="grain group relative mt-2.5 block overflow-hidden border border-pp/40 bg-[radial-gradient(ellipse_at_100%_0%,rgba(123,47,255,.55),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgba(116,82,162,.35),transparent_60%)] p-6 md:p-12">
      <p className="micro font-bold text-pp-glow">{t("home.b2bEyebrow")}</p>
      <p className="label mt-2 text-[40px] leading-[.88] md:text-[96px]">WE MAKE<br />YOUR <span className="text-pp">MERCH.</span></p>
      <p className="mt-4 max-w-[560px] text-[14px] text-white/75 md:text-[16px]">{t("home.b2bText")}</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <span className="label rounded-full bg-pp px-6 py-3 text-[13px] transition group-hover:brightness-110">{t("nav.getQuoteArrow")}</span>
        <span className="flex flex-wrap gap-2">{["SILK SCREEN", "DTG", "DTF", "SUBLIMATION", "EMBROIDERY"].map((t) => <span key={t} className="label border border-white/25 px-2 py-0.5 text-[11px]">{t}</span>)}</span>
      </div>
      <p className="label pointer-events-none absolute -bottom-6 right-4 hidden select-none text-[180px] leading-none text-white/[.04] lg:block">OEM</p>
    </Link>
  );
}

/* ───────── Follow us (in place of the newsletter; IG/TikTok content embeds come later) ───────── */
export function FollowBlock({ instagram, tiktok }: { instagram?: string; tiktok?: string }) {
  const { t } = useI18n();
  const handle = instagram ? `@${instagram.replace(/\/+$/, "").split("/").pop()}` : "";
  const links = [
    instagram && { href: instagram, label: t("fb.ig"), d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" },
    tiktok && { href: tiktok, label: t("fb.tiktok"), d: "M15 3c.4 2.4 1.9 4 4.5 4.2v3.4c-1.7 0-3.2-.5-4.5-1.4V16a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v3.5a2.2 2.2 0 1 0 1.6 2.1V3H15Z" },
  ].filter(Boolean) as { href: string; label: string; d: string }[];
  if (!links.length) return null;
  return (
    <section className="mt-2.5 border border-white/10 bg-coal p-6 text-center md:p-12">
      <p className="micro font-bold text-pp-glow">{t("fb.eyebrow")}</p>
      <p className="label mt-2 text-[34px] leading-[.9] md:text-[64px]">{handle.toUpperCase()}</p>
      <p className="mx-auto mt-3 max-w-[440px] text-[14px] text-white/70">{t("fb.title")}</p>
      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener" className="label flex h-12 items-center justify-center gap-2 rounded-full bg-pp px-7 text-[13px] hover:brightness-110">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d={l.d} /></svg>{l.label}
          </a>
        ))}
      </div>
    </section>
  );
}
