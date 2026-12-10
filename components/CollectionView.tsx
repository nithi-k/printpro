"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BANDS, COLLECTION, products, type Band } from "@/lib/catalog";
import ProductCard from "./ProductCard";

const C = "/collections/rock-alarm-2027/";
const SORTS = [["featured", "FEATURED"], ["new", "NEWEST"], ["low", "PRICE, LOW TO HIGH"], ["high", "PRICE, HIGH TO LOW"]] as const;

/* Collection banner — Rock Alarm 2027 key visual (collection-scoped theme) */
function Banner() {
  return (
    <div className="relative mt-1 overflow-hidden bg-ra">
      <img src={COLLECTION.keyVisual} alt="Rock Alarm Festival 2027" className="aspect-[4/3] w-full object-cover md:aspect-[16/6.2]" style={{ objectPosition: "center 42%" }} />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(0,0,0,.85))]" />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-4 md:p-6">
        <div>
          <p className="micro font-bold text-white/70">COLLECTION</p>
          <h1 className="label text-[26px] leading-none md:text-[34px]">ROCK ALARM 2027</h1>
        </div>
        <p className="micro font-bold"><span className="mr-2 inline-block bg-ra-red px-1.5 py-0.5">PRE-ORDER 25.12.2026</span>FESTIVAL 06.02.2027</p>
      </div>
    </div>
  );
}

/* Vertical strip at the right edge, like the festival art strips on the reference */
function SideStrip() {
  return (
    <div className="pointer-events-none absolute -right-5 top-1 hidden h-[640px] w-[46px] overflow-hidden bg-ra xl:block">
      <p className="font-display absolute left-1/2 top-4 origin-top-left translate-x-[16px] rotate-90 whitespace-nowrap text-[28px] tracking-wide">
        ROCK·ALARM FESTIVAL <span className="text-ra-red">2027</span> · ROCK·ALARM FESTIVAL <span className="text-ra-red">2027</span>
      </p>
    </div>
  );
}

export default function CollectionView() {
  const params = useSearchParams();
  const router = useRouter();
  const band = params.get("band") as Band | null;
  const fit = params.get("fit");
  const max = Number(params.get("max")) || 0;
  const [sort, setSort] = useState<string>(params.get("sort") || "featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const list = useMemo(() => {
    let l = products.filter((p) => (!band || p.band === band) && (!fit || p.fit === fit) && (!max || p.price <= max));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "new") l = [...l].sort((a, b) => Number(b.badge === "NEW") - Number(a.badge === "NEW"));
    return l;
  }, [band, fit, max, sort]);

  const go = (q: Record<string, string | null>) => {
    const u = new URLSearchParams();
    const merged = { band, fit, ...q };
    Object.entries(merged).forEach(([k, v]) => v && u.set(k, v));
    router.replace(`${C}${u.toString() ? `?${u}` : ""}`, { scroll: false });
  };
  const active = [band && BANDS[band], fit, max && `≤ ฿${max.toLocaleString()}`].filter(Boolean);

  return (
    <div className="relative xl:pr-10">
      <SideStrip />
      <Banner />
      <div className="relative z-10 my-4 flex items-center justify-between">
        <div className="relative flex items-center gap-3">
          <button onClick={() => setFilterOpen(!filterOpen)} className="micro flex items-center gap-1.5 font-bold hover:text-pp-glow">
            <svg viewBox="0 0 16 16" className="h-3 w-3 stroke-current" strokeWidth="1.5"><path d="M2 4h12M4 8h8M6 12h4" /></svg> FILTER
          </button>
          {active.length > 0 && (
            <button onClick={() => router.replace(C, { scroll: false })} className="micro rounded-full border border-pp px-2 py-[1px] font-bold text-pp-glow">
              {active.join(" · ")} ✕
            </button>
          )}
          <AnimatePresence>
            {filterOpen && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 top-6 z-20 w-60 border border-white/15 bg-coal p-4 shadow-2xl">
                <p className="micro mb-1 font-bold text-pp-glow">ARTIST</p>
                {([[null, "ALL"], ...Object.entries(BANDS).map(([k, v]) => [k, v.toUpperCase()])] as [string | null, string][]).map(([v, l]) => (
                  <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                    <input type="radio" name="band" checked={band === v} onChange={() => go({ band: v })} className="accent-[#7b2fff]" /> {l}
                  </label>
                ))}
                <p className="micro mb-1 mt-3 font-bold text-pp-glow">FIT</p>
                {([[null, "ALL"], ["Regular", "REGULAR"], ["Oversize", "OVERSIZE"]] as [string | null, string][]).map(([v, l]) => (
                  <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                    <input type="radio" name="fit" checked={fit === v} onChange={() => go({ fit: v })} className="accent-[#7b2fff]" /> {l}
                  </label>
                ))}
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
