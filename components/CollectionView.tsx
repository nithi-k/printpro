"use client";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { Collection, Product, SiteSettings } from "@/lib/types";
import ProductCard from "./ProductCard";

const SORTS = [["featured", "FEATURED"], ["new", "NEWEST"], ["low", "PRICE, LOW TO HIGH"], ["high", "PRICE, HIGH TO LOW"]] as const;

/* Collection banner — the collection's own artwork (WooCommerce › Products › Categories › thumbnail) */
function Banner({ c }: { c: Collection }) {
  return (
    <div className="relative mt-1 overflow-hidden bg-ra">
      {c.image ? (
        <img src={c.image} alt={c.name} className="aspect-[4/3] w-full object-cover md:aspect-[16/6.2]" style={{ objectPosition: "center 42%" }} />
      ) : (
        <div className="aspect-[16/5] w-full bg-[radial-gradient(ellipse_at_70%_30%,#7b2fff,#000_70%)]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(0,0,0,.85))]" />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-4 md:p-6">
        <div>
          <p className="micro font-bold text-white/70">COLLECTION</p>
          <h1 className="label text-[26px] leading-none md:text-[34px]">{c.name.toUpperCase()}</h1>
        </div>
        {c.description && <p className="micro max-w-[480px] font-bold md:text-right">{c.description}</p>}
      </div>
    </div>
  );
}

function SideStrip({ name }: { name: string }) {
  const t = name.toUpperCase();
  return (
    <div className="pointer-events-none absolute -right-5 top-1 hidden h-[640px] w-[46px] overflow-hidden bg-ra xl:block">
      <p className="font-display absolute left-1/2 top-4 origin-top-left translate-x-[16px] rotate-90 whitespace-nowrap text-[28px] tracking-wide">
        {t} <span className="text-ra-red">✦</span> {t} <span className="text-ra-red">✦</span> {t}
      </p>
    </div>
  );
}

export default function CollectionView({ collection, products }: { collection: Collection; products: Product[]; settings?: SiteSettings }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const band = params.get("band");
  const fit = params.get("fit");
  const max = Number(params.get("max")) || 0;
  const [sort, setSort] = useState<string>(params.get("sort") || "featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const artists = useMemo(() => {
    const m = new Map<string, string>();
    products.forEach((p) => p.band && m.set(p.band, p.bandName || p.band));
    return [...m];
  }, [products]);
  const fits = useMemo(() => [...new Set(products.map((p) => p.fit).filter(Boolean))] as string[], [products]);

  const list = useMemo(() => {
    let l = products.filter((p) => (!band || p.band === band) && (!fit || p.fit === fit) && (!max || p.price <= max));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "new") l = [...l].sort((a, b) => Number(/new/i.test(b.badge ?? "")) - Number(/new/i.test(a.badge ?? "")));
    return l;
  }, [products, band, fit, max, sort]);

  const go = (q: Record<string, string | null>) => {
    const u = new URLSearchParams();
    Object.entries({ band, fit, ...q }).forEach(([k, v]) => v && u.set(k, v));
    router.replace(`${path}${u.toString() ? `?${u}` : ""}`, { scroll: false });
  };
  const active = [band && (artists.find(([s]) => s === band)?.[1] ?? band), fit, max && `≤ ฿${max.toLocaleString()}`].filter(Boolean);

  return (
    <div className="relative xl:pr-10">
      <SideStrip name={collection.name} />
      <Banner c={collection} />
      <div className="relative z-10 my-4 flex items-center justify-between">
        <div className="relative flex items-center gap-3">
          <button onClick={() => setFilterOpen(!filterOpen)} className="micro flex items-center gap-1.5 font-bold hover:text-pp-glow">
            <svg viewBox="0 0 16 16" className="h-3 w-3 stroke-current" strokeWidth="1.5"><path d="M2 4h12M4 8h8M6 12h4" /></svg> FILTER
          </button>
          {active.length > 0 && (
            <button onClick={() => router.replace(path, { scroll: false })} className="micro rounded-full border border-pp px-2 py-[1px] font-bold text-pp-glow">
              {active.join(" · ")} ✕
            </button>
          )}
          <AnimatePresence>
            {filterOpen && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 top-6 z-20 w-60 border border-white/15 bg-coal p-4 shadow-2xl">
                {artists.length > 1 && (
                  <>
                    <p className="micro mb-1 font-bold text-pp-glow">ARTIST</p>
                    {([[null, "ALL"], ...artists.map(([k, v]) => [k, v.toUpperCase()])] as [string | null, string][]).map(([v, l]) => (
                      <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                        <input type="radio" name="band" checked={band === v} onChange={() => go({ band: v })} className="accent-[#7b2fff]" /> {l}
                      </label>
                    ))}
                  </>
                )}
                {fits.length > 1 && (
                  <>
                    <p className="micro mb-1 mt-3 font-bold text-pp-glow">FIT</p>
                    {([[null, "ALL"], ...fits.map((f) => [f, f.toUpperCase()])] as [string | null, string][]).map(([v, l]) => (
                      <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                        <input type="radio" name="fit" checked={fit === v} onChange={() => go({ fit: v })} className="accent-[#7b2fff]" /> {l}
                      </label>
                    ))}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="relative">
          <button onClick={() => setSortOpen(!sortOpen)} className="micro font-bold hover:text-pp-glow">SORT BY: {SORTS.find((s) => s[0] === sort)?.[1]} {sortOpen ? "−" : "+"}</button>
          <AnimatePresence>
            {sortOpen && (
              <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 top-6 z-20 w-52 border border-white/15 bg-coal p-2 shadow-2xl">
                {SORTS.map(([v, l]) => (
                  <li key={v}><button onClick={() => { setSort(v); setSortOpen(false); }} className={`micro w-full px-2 py-1.5 text-left font-bold hover:bg-pp/20 ${sort === v ? "text-pp-glow" : ""}`}>{l}</button></li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>
      <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3">
        {list.map((p) => (
          <motion.div layout key={p.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><ProductCard p={p} /></motion.div>
        ))}
      </motion.div>
      {!list.length && <p className="label py-20 text-center text-[15px] opacity-40">NO PRODUCTS FOUND</p>}
    </div>
  );
}
