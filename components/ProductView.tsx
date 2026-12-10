"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BANDS, COLLECTION, getProduct, products, thb } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";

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
            <div className="pb-4 text-[12px] leading-relaxed opacity-80">{children}</div>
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

export default function ProductView({ slug }: { slug: string }) {
  const p = getProduct(slug)!;
  const idx = products.findIndex((x) => x.slug === slug);
  const next = products[(idx + 1) % products.length];
  const [size, setSize] = useState("");
  const [nudge, setNudge] = useState(0);
  const add = useStore((s) => s.add);
  const related = [...products.filter((x) => x.slug !== slug && x.band === p.band), ...products.filter((x) => x.band !== p.band)].slice(0, 4);
  const tryAdd = () => (size ? add(p.slug, size) : setNudge((n) => n + 1));

  return (
    <div>
      <div className="micro flex justify-between py-2 font-semibold">
        <Link href="/collections/rock-alarm-2027/" className="hover:text-pp-glow">‹ &nbsp;Back to Collection</Link>
        <Link href={`/products/${next.slug}/`} className="hover:text-pp-glow">Next Product &nbsp;›</Link>
      </div>

      <div className="grid gap-8 pt-3 md:grid-cols-[1.35fr_1fr] md:gap-12">
        <ZoomImage src={p.image} alt={p.name} />

        <div className="md:sticky md:top-20 md:self-start md:pt-8">
          <img src={COLLECTION.wordmarkWhite} alt="Rock Alarm Festival" className="mb-4 w-[150px] opacity-90" />
          <h1 className="label text-[22px] leading-none md:text-[26px]">{p.name}</h1>
          <p className="mt-2 text-[11px] opacity-80">{thb(p.price)}</p>
          <p className="micro mt-1 font-bold text-pp-glow">PRE-ORDER · {BANDS[p.band].toUpperCase()} · {p.fit.toUpperCase()} FIT</p>

          <motion.div key={nudge} animate={nudge ? { x: [0, -6, 6, -3, 3, 0] } : {}} className="mt-5 flex flex-wrap gap-1.5">
            {p.sizes.map((o) => (
              <button key={o} onClick={() => setSize(o)} className={`rounded-full border px-3 py-[5px] text-[10px] font-semibold transition ${size === o ? "border-pp bg-pp" : "border-white/50 hover:border-pp"}`}>{o}</button>
            ))}
          </motion.div>

          <button onClick={tryAdd} className="label mt-5 w-full rounded-full border border-white py-2 text-[11px] transition hover:border-pp hover:bg-pp">
            {size ? "ADD TO CART" : "SELECT A SIZE"}
          </button>
          <button onClick={tryAdd} className="mt-2 w-full rounded-full bg-pp py-2.5 text-[12px] font-bold shadow-[0_6px_24px_rgba(123,47,255,.35)] hover:brightness-110">
            Pre-order now
          </button>

          <div className="mt-6 border-t border-white/15">
            <Accordion title="DETAILS">
              <p>{p.details}</p>
              <ul className="mt-2 list-disc pl-4">
                <li>{p.fit === "Oversize" ? "Garment-dyed washed cotton, oversize fit" : "100% cotton, regular fit"}</li>
                <li>Printed by PrintPro with CBG in-house ink</li>
              </ul>
            </Accordion>
            <Accordion title="SIZE GUIDE">
              <table className="w-full text-left">
                <thead><tr className="font-bold"><th>SIZE</th><th>CHEST (IN)</th><th>LENGTH (IN)</th></tr></thead>
                <tbody>{(p.fit === "Oversize"
                  ? [["S", 44, 27], ["M", 46, 28], ["L", 48, 29], ["XL", 50, 30], ["2XL", 52, 31], ["3XL", 54, 32]]
                  : [["S", 36, 27], ["M", 38, 28], ["L", 40, 29], ["XL", 42, 30], ["2XL", 44, 31], ["3XL", 46, 32]]).map(([s, c, l]) => <tr key={s}><td>{s}</td><td>{c}</td><td>{l}</td></tr>)}</tbody>
              </table>
              <p className="mt-2 opacity-60">* Placeholder measurements — confirm with production.</p>
            </Accordion>
            <Accordion title="SHIPPING & RETURNS">
              <p>Pre-order opens 25.12.2026. Ship to your door, or pick up at the merch booth on festival day (06.02.2027). Free shipping in Thailand on orders over ฿1,500.</p>
            </Accordion>
          </div>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="label mb-4 text-[15px]">YOU MAY ALSO LIKE</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
      </section>
    </div>
  );
}
