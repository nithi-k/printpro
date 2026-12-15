"use client";
import FollowPrompt from "@/components/FollowPrompt";
import QuickView from "@/components/QuickView";
import { usePartner } from "@/lib/usePartner";
import LoginChooser from "@/components/LoginChooser";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Collection, Product, Site } from "@/lib/types";
import { thb } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useI18n } from "./I18n";
import { locales, switchLocale } from "@/lib/i18n";

// Bump v= when the logo file changes, so browsers load the new one.
export const LOGO = "/images/printpro-logo.png?v=3";

/* ───────── PrintPro logo ───────── */
export function Logo({ className = "" }: { className?: string }) {
  return <img src={LOGO} alt="PrintPro" className={className} />;
}

const asDate = (s: string) => (/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}${s.length <= 16 ? ":00" : ""}+07:00`);

type Data = { site: Site; products: Product[]; collections: Collection[] };

function NavGroup({ title, items, open: initial = false, onNav }: { title: string; items: string[][]; open?: boolean; onNav?: () => void }) {
  const [open, setOpen] = useState(initial);
  const { href } = useI18n();
  if (!items.length) return null;
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="label flex w-full items-center justify-between text-[15px] leading-[1.15] hover:text-pp-glow">
        {title} <span className="text-[16px] font-normal">{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-[10px]">
            {items.map(([l, h]) => (
              <li key={l + h}><Link href={href(h)} onClick={onNav} className="micro block hover:text-pp-glow max-lg:py-1.5 max-lg:text-[13px]">{l}</Link></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Mobile menu: the two partner programmes as big, easy-to-spot cards */
function PartnerCards({ onNav, partner }: { onNav?: () => void; partner: ReturnType<typeof usePartner> }) {
  const { t, href } = useI18n();
  const cards = [
    { eyebrow: t("nav.forArtists"), title: t("nav.collectionPartner"), text: t("m.artistsCard"),
      to: partner === "approved" ? "/partner/" : "/partner-program/", cta: partner === "approved" ? t("nav.viewSales") : partner === "pending" ? t("nav.applicationStatus") : t("nav.joinPartner") },
    { eyebrow: t("nav.forBrands"), title: t("nav.merchPartner"), text: t("m.brandsCard"), to: "/merch-partner/", cta: t("nav.getQuoteArrow") },
  ];
  return (
    <div className="mt-5 grid gap-2.5">
      {cards.map((c) => (
        <Link key={c.title} href={href(c.to)} onClick={onNav}
          className="grain block border border-pp/50 bg-[radial-gradient(ellipse_at_100%_0%,rgba(123,47,255,.45),transparent_60%)] p-4 active:bg-pp/20">
          <p className="micro font-bold text-white/50">{c.eyebrow}</p>
          <p className="label mt-0.5 text-[20px] leading-none">{c.title}</p>
          <p className="mt-1.5 text-[13px] leading-snug text-white/70">{c.text}</p>
          <span className="label mt-3 inline-block rounded-full bg-pp px-3 py-1.5 text-[12px]">{c.cta}</span>
        </Link>
      ))}
    </div>
  );
}

function SideContent({ site, collections, onNav, mobile = false }: Data & { onNav?: () => void; mobile?: boolean }) {
  const partner = usePartner();
  const set = useStore((s) => s.set);
  const { t, href } = useI18n();
  const first = href(collections[0] ? `/collections/${collections[0].slug}/` : "/");
  // Shop menu: every collection (newest first, from WooCommerce category order); artist/fit filtering lives in each collection's FILTER.
  const s = site.settings;
  const socials = [["facebook", s.facebook], ["instagram", s.instagram], ["tiktok", s.tiktok]].filter(([, u]) => u);
  return (
    <div className="flex h-full flex-col">
      <Link href={first} onClick={onNav} className="label block text-[15px] leading-[1.15] text-pp-glow hover:text-white">{t("nav.preorderNow")}</Link>
      <NavGroup title={t("nav.collections")} open onNav={onNav} items={collections.map((c) => [c.name.toUpperCase(), `/collections/${c.slug}/`])} />
      {mobile && <PartnerCards onNav={onNav} partner={partner} />}
      <div className={`mt-4 border-t border-white/10 pt-3 ${mobile ? "hidden" : ""}`}>
        <p className="micro mb-1 font-bold text-white/40">{t("nav.forArtists")}</p>
        <NavGroup title={t("nav.collectionPartner")} open onNav={onNav} items={[
          [t("nav.ppHow"), "/partner-program/#how"], [t("nav.ppRoles"), "/partner-program/#roles"],
          [t("nav.ppDashboard"), "/partner-program/#dashboard"], [t("nav.ppTerms"), "/partner-program/#terms"], [t("nav.ppFaq"), "/partner-program/#faq"],
        ]} />
        {partner === "approved" ? (
          <Link href={href("/partner/")} onClick={onNav} className="label mt-2 inline-block rounded-full bg-pp px-3 py-1.5 text-[12px] hover:brightness-110">{t("nav.viewSales")}</Link>
        ) : partner === "pending" ? (
          <Link href={href("/partner-program/#join")} onClick={onNav} className="label mt-2 inline-block rounded-full border border-pp px-3 py-1.5 text-[12px] hover:bg-pp">{t("nav.applicationStatus")}</Link>
        ) : (
          <Link href={href("/partner-program/#join")} onClick={onNav} className="label mt-2 inline-block rounded-full border border-pp px-3 py-1.5 text-[12px] hover:bg-pp">{t("nav.joinPartner")}</Link>
        )}
      </div>
      <div className={`mt-6 ${mobile ? "hidden" : ""}`}>
        <p className="micro mb-1 font-bold text-white/40">{t("nav.forBrands")}</p>
        <NavGroup title={t("nav.merchPartner")} open onNav={onNav} items={[
          [t("nav.whatWeMake"), "/merch-partner/#products"], [t("nav.techniques"), "/merch-partner/#techniques"],
          [t("nav.sustainability"), "/merch-partner/#sustainability"], [t("nav.activities"), "/activities/"], [t("nav.getQuote"), "/merch-partner/#quote"],
        ]} />
        <Link href={href("/merch-partner/#quote")} onClick={onNav} className="label mt-2 inline-block rounded-full bg-pp px-3 py-1.5 text-[12px] hover:brightness-110">{t("nav.getQuoteArrow")}</Link>
      </div>
      {socials.length > 0 && (
        <div className="mt-5 flex gap-3 max-lg:gap-5">
          {socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener" aria-label={name} className="hover:text-pp-glow max-lg:p-1"><SocialIcon name={name} /></a>)}
        </div>
      )}
      <ul className="mt-5">
        {site.pages.map((p) => <li key={p.slug}><Link href={href(`/pages/${p.slug}/`)} onClick={onNav} className="micro block font-bold uppercase hover:text-pp-glow max-lg:py-1.5">{p.title}</Link></li>)}
        <li><button onClick={() => set({ subscribeOpen: true })} className="micro font-bold hover:text-pp-glow max-lg:py-1.5">{t("nav.subscribe")}</button></li>
      </ul>
      <p className="micro mt-4 opacity-50">{t("nav.copyright", { year: new Date().getFullYear() })}</p>
    </div>
  );
}

function SocialIcon({ name }: { name: string }) {
  const d: Record<string, string> = {
    facebook: "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z",
    instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
    tiktok: "M15 3c.4 2.4 1.9 4 4.5 4.2v3.4c-1.7 0-3.2-.5-4.5-1.4V16a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v3.5a2.2 2.2 0 1 0 1.6 2.1V3H15Z",
  };
  return <svg viewBox="0 0 24 24" className="h-[13px] w-[13px] fill-current"><path d={d[name]} /></svg>;
}

/* ───────── Countdown bar (in place of the reference's live-radio bar) ───────── */
function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (now === null || !target) return null;
  const ms = Math.max(0, new Date(asDate(target)).getTime() - now);
  if (Number.isNaN(ms)) return null;
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60, done: ms === 0 };
}
const pad = (n: number) => String(n).padStart(2, "0");

function useStatus(site: Site) {
  const { t: tr } = useI18n();
  const s = site.settings;
  const pre = useCountdown(s.preorder_date);
  const fest = useCountdown(s.festival_date);
  return pre && !pre.done ? { label: tr("top.preorderIn"), c: pre } : fest && !fest.done ? { label: tr("top.festivalIn"), c: fest } : null;
}
function useCartCount() {
  const lines = useStore((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? lines.reduce((a, l) => a + l.qty, 0) : 0;
}

function CartButton() {
  const set = useStore((s) => s.set);
  const { t } = useI18n();
  const count = useCartCount();
  return (
    <button aria-label={t("top.cart")} onClick={() => set({ cartOpen: true })} className="relative grid h-10 w-10 place-items-center hover:text-pp-glow lg:h-6 lg:w-6">
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px] fill-none stroke-current lg:h-[18px] lg:w-[18px]" strokeWidth="1.8"><path d="M5 8h14l-1.2 12H6.2L5 8Zm3 0a4 4 0 0 1 8 0" /></svg>
      {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-[16px] min-w-[16px] place-items-center rounded-full bg-pp px-1 text-[9px] font-bold text-white lg:-right-1.5 lg:-top-1">{count}</span>}
    </button>
  );
}

/* Mobile: one-row header — menu · logo · search · cart */
function MobileHeader() {
  const set = useStore((s) => s.set);
  const { t, href } = useI18n();
  return (
    <header className="sticky top-0 z-40 grid h-[56px] grid-cols-[1fr_auto_1fr] items-center bg-black px-2 lg:hidden">
      <button onClick={() => set({ menuOpen: true })} aria-label={t("nav.menu")} className="grid h-10 w-10 place-items-center">
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] stroke-current" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <Link href={href("/")} aria-label="PrintPro"><Logo className="h-10" /></Link>
      <div className="flex justify-end">
        <button aria-label={t("top.search")} onClick={() => set({ searchOpen: true })} className="grid h-10 w-10 place-items-center">
          <svg viewBox="0 0 24 24" className="h-[20px] w-[20px] fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.3-4.3" /></svg>
        </button>
        <CartButton />
      </div>
    </header>
  );
}

/* Mobile: thin strip under the header for the music link + countdown; slides away while scrolling down */
function MobileStrip({ site }: { site: Site }) {
  const s = site.settings;
  const st = useStatus(site);
  const { t, href } = useI18n();
  const [hide, setHide] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => { const y = scrollY; if (Math.abs(y - last) > 6) { setHide(y > last && y > 80); last = y; } };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  if (!s.topbar_title && !st) return null;
  return (
    <div className={`sticky top-[56px] z-30 border-b border-white/10 bg-black transition-transform duration-300 lg:hidden ${hide ? "-translate-y-full" : ""}`}>
      <Link href={s.topbar_link || href("/")} className="flex h-[34px] items-center gap-2 px-4 text-[12px]">
        <span className="grid h-[16px] w-[16px] shrink-0 place-items-center rounded-full bg-pp text-[7px]">▶</span>
        <span className="min-w-0 flex-1 truncate font-semibold">{s.topbar_title}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold">
          <span className="blink inline-block h-[6px] w-[6px] rounded-full bg-pp-glow" />
          {st ? <><span className="text-white/60">{st.label}</span> <span className="tabular-nums">{`${st.c.d}D ${pad(st.c.h)}:${pad(st.c.m)}:${pad(st.c.s)}`}</span></> : t("top.live")}
        </span>
      </Link>
    </div>
  );
}

function TopBar({ site }: { site: Site }) {
  const set = useStore((s) => s.set);
  const { t: tr, href } = useI18n();
  const s = site.settings;
  const t = useStatus(site);
  return (
    <div className="flex items-center gap-4">
      <Link href={s.topbar_link || href("/")} className="flex h-[34px] min-w-0 flex-1 items-center gap-2 border border-[var(--line)] px-3 hover:border-pp sm:gap-3">
        <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-pp text-[8px]">▶</span>
        <span className="truncate font-semibold sm:shrink-0">{s.topbar_title}</span>
        <span className="hidden truncate opacity-70 md:block">{s.topbar_text}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-pp px-2.5 py-[3px] text-[10px] font-bold text-white">
          <span className="blink inline-block h-[6px] w-[6px] rounded-full bg-white" />
          {t ? <><span className="hidden sm:inline">{t.label} </span>{`${t.c.d}D ${pad(t.c.h)}:${pad(t.c.m)}:${pad(t.c.s)}`}</> : tr("top.live")}
        </span>
      </Link>
      <div className="flex items-center gap-3">
        <LangSwitch />
        <IconBtn label={tr("top.search")} onClick={() => set({ searchOpen: true })} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.3-4.3" />
        <Link href={href("/account/")} aria-label={tr("top.account")} className="grid h-6 w-6 place-items-center hover:text-pp-glow">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.8"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" /></svg>
        </Link>
        <CartButton />
      </div>
    </div>
  );
}

/* ───────── TH | EN switch: same page in the other language ───────── */
function LangSwitch() {
  const { lang, t } = useI18n();
  const path = usePathname();
  // Keep filters (?band=…) when switching; read on the client to stay static-render friendly.
  const [q, setQ] = useState("");
  useEffect(() => setQ(window.location.search.slice(1)), [path]);
  return (
    <div role="group" aria-label={t("nav.language")} className="flex items-center overflow-hidden rounded-full border border-[var(--line)] text-[10px] font-bold">
      {locales.map((l) => (
        <Link key={l} href={`${switchLocale(path, l)}${q ? `?${q}` : ""}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} scroll={false}
          className={`px-2 py-[3px] uppercase transition ${l === lang ? "bg-pp text-white" : "text-white/60 hover:text-white"}`}>{l}</Link>
      ))}
    </div>
  );
}

function IconBtn({ d, label, onClick, className = "grid" }: { d: string; label: string; onClick?: () => void; className?: string }) {
  return (
    <button aria-label={label} onClick={onClick} className={`h-6 w-6 place-items-center hover:text-pp-glow ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round"><path d={d} /></svg>
    </button>
  );
}

/* ───────── Cart drawer → checkout (Commerce API) ───────── */
function CartDrawer({ site, products }: { site: Site; products: Product[] }) {
  const { lines, cartOpen, set, qty } = useStore();
  const [going, setGoing] = useState(false);
  const router = useRouter();
  const { t, href } = useI18n();
  useEffect(() => { if (!cartOpen) setGoing(false); }, [cartOpen]);
  const freeShip = Number(site.settings.free_ship) || 0;
  const sub = lines.reduce((a, x) => a + x.price * x.qty, 0);
  const left = Math.max(0, freeShip - sub);
  const canCheckout = Boolean(site.checkoutUrl) && lines.length > 0 && lines.every((l) => l.id > 0);
  const checkout = () => {
    if (!site.checkoutUrl || !canCheckout) return;
    setGoing(true);
    set({ cartOpen: false });
    router.push(site.checkoutUrl);
  };
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => set({ cartOpen: false })} />
          <motion.aside className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-[420px] flex-col border-l border-white/10 bg-coal"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <p className="label text-[15px]">{t("cart.title", { n: lines.reduce((a, x) => a + x.qty, 0) })}</p>
              <button onClick={() => set({ cartOpen: false })} className="label text-[12px] underline hover:text-pp-glow">{t("nav.close")}</button>
            </div>
            {freeShip > 0 && (
              <div className="border-b border-white/10 px-5 py-3">
                <p className="micro">{left ? t("cart.awayFromFree", { amount: thb(left) }) : <span className="text-pp-glow">{t("cart.freeUnlocked")}</span>}</p>
                <div className="mt-2 h-[3px] bg-white/10"><div className="h-full bg-pp transition-all duration-500" style={{ width: `${Math.min(100, (sub / freeShip) * 100)}%` }} /></div>
              </div>
            )}
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {!lines.length && <li className="label pt-16 text-center text-[15px] opacity-40">{t("cart.empty")}</li>}
              {lines.map((l) => (
                <li key={l.slug + l.size} className="flex gap-3">
                  <Link href={href(`/products/${l.slug}/`)} onClick={() => set({ cartOpen: false })} className="h-[100px] w-[100px] shrink-0 overflow-hidden bg-card">
                    <img src={l.image} alt={l.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <p className="label text-[13px] leading-tight">{l.name}</p>
                    <p className="micro opacity-60">{l.size}{l.fit ? ` · ${l.fit}` : ""}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-white/30">
                        <button className="px-2.5 py-1 hover:text-pp-glow" onClick={() => qty(l.slug, l.size, l.qty - 1)}>−</button>
                        <span className="w-6 text-center">{l.qty}</span>
                        <button className="px-2.5 py-1 hover:text-pp-glow" onClick={() => qty(l.slug, l.size, l.qty + 1)}>+</button>
                      </div>
                      <span className="font-semibold">{thb(l.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {(() => {
              // Recommendations: same collection as what's in the cart, in stock, not already in the cart
              if (!lines.length) return null;
              const inCart = new Set(lines.map((l) => l.slug));
              const cols = new Set(products.filter((p) => inCart.has(p.slug)).map((p) => p.collection));
              const recs = products.filter((p) => p.inStock && !inCart.has(p.slug) && cols.has(p.collection)).slice(0, 6);
              if (!recs.length) return null;
              return (
                <div className="border-t border-white/10 px-5 pt-3">
                  <p className="micro mb-2 font-bold text-white/60">{t("cart.more")}</p>
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3">
                    {recs.map((p) => (
                      <button key={p.slug} onClick={() => set({ quick: p })} className="w-[92px] shrink-0 text-left">
                        <img src={p.image} alt={p.name} className="aspect-square w-full bg-card object-cover" />
                        <p className="mt-1 truncate text-[11px] font-semibold">{p.name}</p>
                        <p className="text-[11px] opacity-60">{thb(p.price)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
            <div className="border-t border-white/10 p-5">
              <div className="label mb-3 flex justify-between text-[15px]"><span>{t("cart.subtotal")}</span><span>{thb(sub)}</span></div>
              <button onClick={checkout} disabled={!canCheckout || going} className="label w-full rounded-full bg-pp py-3.5 text-[13px] text-white transition hover:bg-white hover:text-black disabled:opacity-30">
                {going ? t("cart.going") : t("cart.checkout")}
              </button>
              <p className="micro mt-2 text-center opacity-50">
                {site.checkoutUrl ? t("cart.secure") : t("cart.offline")}
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────── Search, subscribe popup, mobile menu ───────── */
function Overlays(props: Data) {
  const { searchOpen, subscribeOpen, menuOpen, set } = useStore();
  const { t, href } = useI18n();
  const [q, setQ] = useState("");
  const hits = q.length > 1 ? props.products.filter((p) => `${p.name} ${p.bandName ?? ""}`.toLowerCase().includes(q.toLowerCase())) : [];
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && set({ searchOpen: false, subscribeOpen: false, menuOpen: false, cartOpen: false });
    addEventListener("keydown", k);
    let t: ReturnType<typeof setTimeout> | undefined;
    try { if (!localStorage.getItem("pp-sub-seen")) t = setTimeout(() => { set({ subscribeOpen: true }); localStorage.setItem("pp-sub-seen", "1"); }, 6000); } catch {}
    return () => { removeEventListener("keydown", k); if (t) clearTimeout(t); };
  }, [set]);
  return (
    <>
      <AnimatePresence>
        {searchOpen && (
          <motion.div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mx-auto max-w-4xl px-6 pt-24">
              <div className="flex items-center gap-3 border-b-2 border-pp pb-2">
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search.placeholder")} className="label w-full bg-transparent text-4xl outline-none placeholder:text-white/25" />
                <button onClick={() => { set({ searchOpen: false }); setQ(""); }} className="label underline hover:text-pp-glow">{t("nav.close")}</button>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                {hits.map((p) => (
                  <Link key={p.slug} href={href(`/products/${p.slug}/`)} onClick={() => { set({ searchOpen: false }); setQ(""); }} className="group">
                    <div className="aspect-square overflow-hidden bg-card"><img src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" /></div>
                    <p className="label mt-2 text-[12px]">{p.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {subscribeOpen && (
          <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => set({ subscribeOpen: false })}>
            <motion.div initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()} className="relative grid w-full max-w-[760px] overflow-hidden border border-white/10 bg-coal md:grid-cols-2">
              <button onClick={() => set({ subscribeOpen: false })} aria-label={t("sub.close")} className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/30 bg-black hover:border-pp">✕</button>
              <div className="flex flex-col justify-center p-8 md:p-10">
                <p className="text-[28px] font-bold leading-[1.05] tracking-tight">{t("sub.title", { off: "§" }).split("§")[0]}<span className="text-pp-glow">{t("sub.off")}</span>{t("sub.title", { off: "§" }).split("§")[1]}</p>
                <p className="micro mt-3 opacity-60">{t("sub.text")}</p>
                {(() => {
                  const ig = props.site.settings.instagram || "https://www.instagram.com/printprotshirt/";
                  const user = ig.replace(/\/+$/, "").split("/").pop();
                  return (
                    <div className="mt-6 space-y-2">
                      <a href={`https://ig.me/m/${user}`} target="_blank" rel="noopener" onClick={() => set({ subscribeOpen: false })} className="label block w-full rounded-md bg-pp py-2.5 text-center text-[13px] hover:brightness-110">{t("sub.dm")}</a>
                      <a href={ig} target="_blank" rel="noopener" className="block w-full rounded-md border border-white/25 py-2.5 text-center text-[13px] hover:border-pp">{t("sub.profile")}</a>
                    </div>
                  );
                })()}
              </div>
              <div className="grain hidden place-items-center bg-[radial-gradient(circle_at_50%_40%,#3b1680,#000_70%)] p-10 md:grid">
                <Logo className="w-[78%]" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.aside className="fixed inset-0 z-[65] overflow-y-auto bg-black p-5 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-4 flex items-center justify-between">
              <Logo className="h-11" />
              <button onClick={() => set({ menuOpen: false })} aria-label={t("nav.close")} className="grid h-10 w-10 place-items-center rounded-full border border-white/25">✕</button>
            </div>
            <div className="mb-5 flex items-center justify-between gap-3 border-y border-white/10 py-3">
              <Link href={href("/account/")} onClick={() => set({ menuOpen: false })} className="flex items-center gap-2 text-[14px] font-semibold">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" /></svg>
                {t("top.account")}
              </Link>
              <LangSwitch />
            </div>
            <SideContent {...props} mobile onNav={() => set({ menuOpen: false })} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────── Frame: fixed left sidebar + content ───────── */
export default function Shell({ children, ...data }: Data & { children: React.ReactNode }) {
  const set = useStore((s) => s.set);
  const { t, href } = useI18n();
  return (
    <>
      <aside className="no-scrollbar fixed inset-y-0 left-0 z-40 hidden w-[var(--side)] overflow-y-auto bg-black px-5 pb-20 pt-3 lg:block">
        <Link href={href("/")} className="mb-4 block"><Logo className="w-[150px]" /></Link>
        <SideContent {...data} />
      </aside>
      <MobileHeader />
      <div className="lg:pl-[var(--side)]">
        <MobileStrip site={data.site} />
        <div className="sticky top-0 z-30 hidden bg-black px-5 py-2.5 lg:block"><TopBar site={data.site} /></div>
        <main className="px-4 pb-24 lg:px-5">{children}</main>
      </div>
      <button onClick={() => set({ subscribeOpen: true })} className="fixed bottom-4 left-4 z-50 hidden lg:block rounded-md bg-pp px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_30px_rgba(123,47,255,.45)] hover:brightness-110">
        {t("sub.floating")}
      </button>
      <CartDrawer site={data.site} products={data.products} />
      <QuickView />
      <Overlays {...data} />
      <LoginChooser />
      <FollowPrompt instagram={data.site.settings.instagram} tiktok={data.site.settings.tiktok} />
    </>
  );
}
