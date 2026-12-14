"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { thb } from "@/lib/format";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";
import { sizeGuide } from "@/content/site";

function Accordion({ title, children, id, open: forced, onToggle }: { title: string; children: React.ReactNode; id?: string; open?: boolean; onToggle?: (o: boolean) => void }) {
  const [own, setOwn] = useState(false);
  const open = forced ?? own;
  const setOpen = (o: boolean) => (onToggle ? onToggle(o) : setOwn(o));
  return (
    <div id={id} className="scroll-mt-24 border-b border-white/15">
      <button onClick={() => setOpen(!open)} className="micro flex w-full items-center justify-between py-3 font-bold hover:text-pp-glow">
        {title} <span className="text-[16px] font-normal">{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="wp-content pb-4 !text-[12px]">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Hover-to-zoom image: the photo follows the cursor at 2x */
function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [z, setZ] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="relative aspect-square cursor-zoom-in overflow-hidden bg-card"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZ({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      onMouseLeave={() => setZ(null)}
    >
      <img src={src} alt={alt} className="h-full w-full object-cover transition-transform duration-200" style={z ? { transform: "scale(2)", transformOrigin: `${z.x}% ${z.y}%` } : undefined} />
    </div>
  );
}

export default function ProductView({ product: p, next, related, logo, freeShip = 0 }: { product: Product; next: Product; related: Product[]; logo: string; freeShip?: number }) {
  const [size, setSize] = useState(p.sizes.length === 1 && !p.soldOut?.includes(p.sizes[0]) ? p.sizes[0] : "");
  const [img, setImg] = useState(0);
  const [nudge, setNudge] = useState(0);
  const [qty, setQty] = useState(1);
  const [sizingOpen, setSizingOpen] = useState(false);
  const add = useStore((s) => s.add);
  const needsSize = p.sizes.length > 0;
  const tryAdd = () => (!p.inStock ? null : !needsSize || size ? add(p, size || "-", qty) : setNudge((n) => n + 1));
  const openSizing = () => { setSizingOpen(true); setTimeout(() => document.getElementById("size-guide")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };

  return (
    <div>
      <div className="micro flex justify-between py-2 font-semibold">
        <Link href={`/collections/${p.collection}/`} className="hover:text-pp-glow">‹ &nbsp;Back to Collection</Link>
        <Link href={`/products/${next.slug}/`} className="hover:text-pp-glow">Next Product &nbsp;›</Link>
      </div>

      <div className="grid gap-8 pt-3 md:grid-cols-[1.35fr_1fr] md:gap-12">
        <div>
          <ZoomImage src={p.images[img] ?? p.image} alt={p.name} />
          {p.images.length > 1 && (
            <div className="mt-2 flex gap-2">
              {p.images.map((src, k) => (
                <button key={src} onClick={() => setImg(k)} className={`h-20 w-20 overflow-hidden bg-card ring-2 ${k === img ? "ring-pp" : "ring-transparent"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:sticky md:top-20 md:self-start md:pt-8">
          {logo && p.collection && <img src={logo} alt="" className="mb-4 w-[150px] opacity-90" />}
          <h1 className="label text-[22px] leading-none md:text-[26px]">{p.name}</h1>
          <p className="micro mt-2 font-bold text-pp-glow">
            {[p.inStock ? "PRE-ORDER" : "SOLD OUT", p.bandName].filter(Boolean).join(" · ").toUpperCase()}
          </p>

          {p.fit && <p className="mt-5 text-[12px] text-white/60">Fit: <span className="text-white">{p.fit}</span></p>}

          {needsSize && (
            <div className="mt-4">
              <p className="text-[12px] text-white/60">Size: <span className="text-white">{size || "Select a size"}</span></p>
              <motion.div key={nudge} animate={nudge ? { x: [0, -6, 6, -3, 3, 0] } : {}} className="mt-2 flex flex-wrap gap-2">
                {p.sizes.map((o) => {
                  const out = p.soldOut?.includes(o);
                  return (
                    <button key={o} disabled={out} title={out ? "Sold out" : undefined} onClick={() => setSize(o)}
                      className={`relative grid h-11 min-w-11 place-items-center overflow-hidden border px-2 text-[12px] font-bold transition disabled:cursor-not-allowed disabled:border-white/25 disabled:text-white/35 ${size === o ? "border-pp bg-pp text-white outline outline-2 outline-offset-2 outline-pp" : "border-white/50 hover:border-white"}`}>
                      {o}
                      {out && <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(255,255,255,.35)_50%,transparent_calc(50%+0.5px))]" />}
                    </button>
                  );
                })}
              </motion.div>
              <div className="mt-2 flex justify-end">
                <button onClick={openSizing} className="flex items-center gap-1.5 text-[12px] text-pp-glow hover:text-white">
                  <svg viewBox="0 0 24 12" className="h-3 w-6 fill-none stroke-current" strokeWidth="1.4"><rect x="1" y="1" width="22" height="10" /><path d="M5 1v4M9 1v3M13 1v4M17 1v3M21 1v4" /></svg>
                  Sizing
                </button>
              </div>
            </div>
          )}

          <p className="label mt-5 text-[30px] leading-none md:text-[34px]">
            {p.compareAt && <s className="mr-3 align-middle text-[16px] font-normal opacity-50">{thb(p.compareAt)}</s>}{thb(p.price)}
          </p>

          <div className="mt-5 flex items-start gap-3 text-[12px] leading-snug">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 fill-none stroke-current" strokeWidth="1.4"><path d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2Z" /><path d="m3 6.5 9 4.5 9-4.5M12 11v11M7.5 4.2l9 4.6" /></svg>
            <div>
              <p>{p.inStock ? "Pre-order: ship to you or pick up at our festival booth" : "This item is sold out"}</p>
              <p className="mt-0.5 text-white/60">
                {freeShip > 0 && <>Free shipping on orders {thb(freeShip)}+ · </>}
                <Link href="/pages/pre-order-faq/" className="text-pp-glow hover:text-white">How pre-orders work</Link>
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <div className="flex h-12 w-[132px] shrink-0 items-center justify-between rounded-full bg-white/10 px-4">
              <button aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="text-[20px] leading-none disabled:opacity-30">−</button>
              <span className="text-[15px] font-semibold tabular-nums">{qty}</span>
              <button aria-label="Increase quantity" disabled={qty >= 10} onClick={() => setQty((q) => Math.min(10, q + 1))} className="text-[20px] leading-none disabled:opacity-30">+</button>
            </div>
            <button onClick={tryAdd} disabled={!p.inStock} className="label h-12 flex-1 rounded-full bg-pp text-[13px] transition hover:brightness-110 disabled:bg-white/15 disabled:opacity-60">
              {!p.inStock ? "SOLD OUT" : needsSize && !size ? "SELECT A SIZE" : "ADD TO CART"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-white/50">{p.inStock ? "Pre-order open" : "Sold out"}</p>

          <div className="mt-6 border-t border-white/15">
            <Accordion title="DETAILS">
              <div dangerouslySetInnerHTML={{ __html: p.description || p.details }} />
            </Accordion>
            <Accordion id="size-guide" title="SIZE GUIDE" open={sizingOpen} onToggle={setSizingOpen}>
              <div className="size-guide" dangerouslySetInnerHTML={{ __html: sizeGuide }} />
            </Accordion>
            <Accordion title="SHIPPING & RETURNS">
              <p><Link href="/pages/shipping-policy/">Shipping</Link> · <Link href="/pages/returns-exchanges/">Returns & exchanges</Link></p>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="label mb-4 text-[15px]">YOU MAY ALSO LIKE</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
