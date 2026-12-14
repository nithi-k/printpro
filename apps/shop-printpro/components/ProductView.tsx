"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { thb } from "@/lib/format";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";
import { sizeGuide } from "@/content/site";

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/15">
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

export default function ProductView({ product: p, next, related, logo }: { product: Product; next: Product; related: Product[]; logo: string }) {
  const [size, setSize] = useState(p.sizes.length === 1 && !p.soldOut?.includes(p.sizes[0]) ? p.sizes[0] : "");
  const [img, setImg] = useState(0);
  const [nudge, setNudge] = useState(0);
  const add = useStore((s) => s.add);
  const needsSize = p.sizes.length > 0;
  const tryAdd = () => (!p.inStock ? null : !needsSize || size ? add(p, size || "-") : setNudge((n) => n + 1));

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
          <p className="mt-2 text-[11px] opacity-80">{p.compareAt && <s className="mr-2 opacity-60">{thb(p.compareAt)}</s>}{thb(p.price)}</p>
          <p className="micro mt-1 font-bold text-pp-glow">
            {[p.inStock ? "PRE-ORDER" : "SOLD OUT", p.bandName, p.fit && `${p.fit} fit`].filter(Boolean).join(" · ").toUpperCase()}
          </p>

          {needsSize && (
            <motion.div key={nudge} animate={nudge ? { x: [0, -6, 6, -3, 3, 0] } : {}} className="mt-5 flex flex-wrap gap-1.5">
              {p.sizes.map((o) => (
                <button key={o} disabled={p.soldOut?.includes(o)} title={p.soldOut?.includes(o) ? "Sold out" : undefined} onClick={() => setSize(o)} className={`rounded-full border px-3 py-[5px] text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:border-white/20 disabled:text-white/30 disabled:line-through ${size === o ? "border-pp bg-pp" : "border-white/50 hover:border-pp"}`}>{o}</button>
              ))}
            </motion.div>
          )}

          <button onClick={tryAdd} disabled={!p.inStock} className="label mt-5 w-full rounded-full border border-white py-2 text-[11px] transition hover:border-pp hover:bg-pp disabled:opacity-40">
            {!p.inStock ? "SOLD OUT" : needsSize && !size ? "SELECT A SIZE" : "ADD TO CART"}
          </button>

          <div className="mt-6 border-t border-white/15">
            <Accordion title="DETAILS">
              <div dangerouslySetInnerHTML={{ __html: p.description || p.details }} />
            </Accordion>
            <Accordion title="SIZE GUIDE">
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
