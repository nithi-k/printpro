"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { Collection, Product, SiteSettings } from "@/lib/types";
import ProductCard from "./ProductCard";
import { useI18n } from "./I18n";
import type { MessageKey } from "@/content/i18n";

const SORTS = [["featured", "col.sort.featured"], ["new", "col.sort.new"], ["low", "col.sort.low"], ["high", "col.sort.high"]] as const satisfies readonly (readonly [string, MessageKey])[];

/* Collection banner — the collection's own artwork (WooCommerce › Products › Categories › thumbnail) */
function Banner({ c }: { c: Collection }) {
  const { t } = useI18n();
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
          <p className="micro font-bold text-white/70">{t("col.collection")}</p>
          <h1 className="label text-[26px] leading-none md:text-[34px]">{c.name.toUpperCase()}</h1>
        </div>
        {c.description && <p className="micro max-w-[480px] font-bold md:text-right">{c.description}</p>}
      </div>
    </div>
  );
}

export default function CollectionView({ collection, products }: { collection: Collection; products: Product[]; settings?: SiteSettings }) {
  const { t } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  // Multi-select: ?band=saosin,underoath&fit=Oversize
  const bands = useMemo(() => (params.get("band") || "").split(",").filter(Boolean), [params]);
  const fitsSel = useMemo(() => (params.get("fit") || "").split(",").filter(Boolean), [params]);
  const max = Number(params.get("max")) || 0;
  const [sort, setSort] = useState<string>(params.get("sort") || "featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  /* Close the filter/sort menus on a click outside them or on Escape */
  useEffect(() => {
    if (!filterOpen && !sortOpen) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!filterRef.current?.contains(t)) setFilterOpen(false);
      if (!sortRef.current?.contains(t)) setSortOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && (setFilterOpen(false), setSortOpen(false));
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [filterOpen, sortOpen]);

  const artists = useMemo(() => {
    const m = new Map<string, string>();
    products.forEach((p) => p.band && m.set(p.band, p.bandName || p.band));
    return [...m];
  }, [products]);
  const fits = useMemo(() => [...new Set(products.map((p) => p.fit).filter(Boolean))] as string[], [products]);

  const list = useMemo(() => {
    let l = products.filter((p) => (!bands.length || (!!p.band && bands.includes(p.band))) && (!fitsSel.length || (!!p.fit && fitsSel.includes(p.fit))) && (!max || p.price <= max));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "new") l = [...l].sort((a, b) => Number(/new/i.test(b.badge ?? "")) - Number(/new/i.test(a.badge ?? "")));
    return l;
  }, [products, bands, fitsSel, max, sort]);

  const go = (next: { band?: string[]; fit?: string[] }) => {
    const u = new URLSearchParams();
    const b = next.band ?? bands, f = next.fit ?? fitsSel;
    if (b.length) u.set("band", b.join(","));
    if (f.length) u.set("fit", f.join(","));
    if (max) u.set("max", String(max));
    router.replace(`${path}${u.toString() ? `?${u}` : ""}`, { scroll: false });
  };
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const artistName = (slug: string) => artists.find(([s]) => s === slug)?.[1] ?? slug;
  const chips: [string, () => void][] = [
    ...bands.map((b) => [artistName(b), () => go({ band: bands.filter((x) => x !== b) })] as [string, () => void]),
    ...fitsSel.map((f) => [f, () => go({ fit: fitsSel.filter((x) => x !== f) })] as [string, () => void]),
  ];

  return (
    <div className="relative">
      <Banner c={collection} />
      {!products.length ? (
        <div className="border-b border-white/15 py-24 text-center md:py-32">
          <p className="label text-[34px] leading-[.95] md:text-[64px]">{t("col.comingSoon")}</p>
          <p className="mx-auto mt-4 max-w-[480px] text-[15px] text-white/60">{t("col.comingSoonText")}</p>
        </div>
      ) : (<>
      <div className="relative z-10 my-4 flex items-center justify-between">
        <div ref={filterRef} className="relative flex items-center gap-3">
          <button onClick={() => setFilterOpen(!filterOpen)} className="micro flex items-center gap-1.5 font-bold hover:text-pp-glow">
            <svg viewBox="0 0 16 16" className="h-3 w-3 stroke-current" strokeWidth="1.5"><path d="M2 4h12M4 8h8M6 12h4" /></svg> {t("col.filter")}
          </button>
          {chips.map(([label, remove]) => (
            <button key={label} onClick={remove} className="micro rounded-full border border-pp px-2 py-[1px] font-bold uppercase text-pp-glow hover:bg-pp/20">
              {label} ✕
            </button>
          ))}
          {chips.length > 1 && (
            <button onClick={() => router.replace(path, { scroll: false })} className="micro font-bold text-white/60 underline hover:text-pp-glow">{t("col.clearAll")}</button>
          )}
          <AnimatePresence>
            {filterOpen && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 top-6 z-20 w-60 border border-white/15 bg-coal p-4 shadow-2xl">
                <button onClick={() => setFilterOpen(false)} aria-label={t("col.closeFilter")} className="absolute right-2 top-2 grid h-7 w-7 place-items-center text-white/70 hover:text-pp-glow">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 stroke-current" strokeWidth="1.6"><path d="M3 3l10 10M13 3 3 13" /></svg>
                </button>
                {artists.length > 1 && (
                  <>
                    <p className="micro mb-1 font-bold text-pp-glow">{t("col.artist")}</p>
                    {([[null, t("col.all")], ...artists.map(([k, v]) => [k, v.toUpperCase()])] as [string | null, string][]).map(([v, l]) => (
                      <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                        <input type="checkbox" checked={v ? bands.includes(v) : !bands.length} onChange={() => go({ band: v ? toggle(bands, v) : [] })} className="accent-[#7b2fff]" /> {l}
                      </label>
                    ))}
                  </>
                )}
                {fits.length > 1 && (
                  <>
                    <p className="micro mb-1 mt-3 font-bold text-pp-glow">{t("col.fit")}</p>
                    {([[null, t("col.all")], ...fits.map((f) => [f, f.toUpperCase()])] as [string | null, string][]).map(([v, l]) => (
                      <label key={l} className="micro flex cursor-pointer items-center gap-2 py-0.5 font-bold">
                        <input type="checkbox" checked={v ? fitsSel.includes(v) : !fitsSel.length} onChange={() => go({ fit: v ? toggle(fitsSel, v) : [] })} className="accent-[#7b2fff]" /> {l}
                      </label>
                    ))}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div ref={sortRef} className="relative">
          <button onClick={() => setSortOpen(!sortOpen)} className="micro font-bold hover:text-pp-glow">{t("col.sortBy", { sort: t(SORTS.find((s) => s[0] === sort)?.[1] ?? "col.sort.featured") })} {sortOpen ? "−" : "+"}</button>
          <AnimatePresence>
            {sortOpen && (
              <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 top-6 z-20 w-52 border border-white/15 bg-coal p-2 shadow-2xl">
                {SORTS.map(([v, l]) => (
                  <li key={v}><button onClick={() => { setSort(v); setSortOpen(false); }} className={`micro w-full px-2 py-1.5 text-left font-bold hover:bg-pp/20 ${sort === v ? "text-pp-glow" : ""}`}>{t(l)}</button></li>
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
      {!list.length && <p className="label py-20 text-center text-[15px] opacity-40">{t("col.none")}</p>}
      </>)}
    </div>
  );
}
