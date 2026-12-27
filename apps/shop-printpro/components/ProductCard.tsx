"use client";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { isComingSoon, thb } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useRecent } from "@/lib/recent";
import { useI18n } from "./I18n";

export default function ProductCard({ p }: { p: Product }) {
  const { t, href } = useI18n();
  const set = useStore((s) => s.set);
  const soon = isComingSoon(p);
  return (
    <div className="group">
      <div className="relative">
        <Link href={href(`/products/${p.slug}/`)} tabIndex={-1} className="relative block aspect-square overflow-hidden bg-card ring-1 ring-transparent transition group-hover:ring-pp">
          {p.badge && <span className="absolute right-2 top-2 z-10 rounded-sm bg-pp px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide md:right-3 md:top-3">{p.badge}</span>}
          {!p.inStock && !soon && <span className="absolute left-2 top-2 z-10 rounded-sm bg-white px-2 py-1 text-[10px] font-bold leading-none text-black md:left-3 md:top-3">{t("card.soldOut")}</span>}
          <img src={p.image} alt={p.name} loading="lazy" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${p.inStock || soon ? "" : "opacity-50"}`} />
          {p.images[1] && <img src={p.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
        </Link>
        {/* Quick view: size + add to cart without leaving the list */}
        {p.inStock && (
          <button onClick={() => set({ quick: p })} aria-label={`${t("qv.open")}: ${p.name}`}
            className="absolute bottom-2 right-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/75 text-white backdrop-blur transition hover:bg-pp md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round"><path d="M5 8h14l-1.2 12H6.2L5 8Zm3 0a4 4 0 0 1 8 0M12 11.5v5M9.5 14h5" /></svg>
          </button>
        )}
      </div>
      <Link href={href(`/products/${p.slug}/`)} className="block">
        <p className="label mt-2.5 text-[12px] leading-tight group-hover:text-pp-glow">{p.name}</p>
        <p className="mt-0.5 text-[12px] opacity-60">
          {p.compareAt && <s className="mr-1 opacity-60">{thb(p.compareAt)}</s>}
          {thb(p.price)}{p.fit === "Oversize" ? ` · ${t("card.oversize")}` : ""}
        </p>
      </Link>
    </div>
  );
}

/** Horizontal, swipeable row of cards (recently viewed, recommendations). */
export function ProductRow({ title, products }: { title: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mt-14">
      <h2 className="label mb-3 text-[15px]">{title}</h2>
      <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
        {products.map((p) => <div key={p.slug} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-auto"><ProductCard p={p} /></div>)}
      </div>
    </section>
  );
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { t } = useI18n();
  const list = useRecent(exclude);
  return <ProductRow title={t("recent.title")} products={list.slice(0, 10)} />;
}
