"use client";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { thb } from "@/lib/format";
import { useI18n } from "./I18n";

export default function ProductCard({ p }: { p: Product }) {
  const { t, href } = useI18n();
  return (
    <Link href={href(`/products/${p.slug}/`)} className="group block">
      <div className="relative aspect-square overflow-hidden bg-card ring-1 ring-transparent transition group-hover:ring-pp">
        {p.badge && <span className="absolute right-3 top-3 z-10 bg-pp px-1.5 py-[3px] text-[9px] font-bold uppercase">{p.badge}</span>}
        {!p.inStock && <span className="absolute left-3 top-3 z-10 bg-white px-1.5 py-[3px] text-[9px] font-bold text-black">{t("card.soldOut")}</span>}
        <img src={p.image} alt={p.name} loading="lazy" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${p.inStock ? "" : "opacity-50"}`} />
        {p.images[1] && <img src={p.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
      </div>
      <p className="label mt-2.5 text-[12px] leading-tight group-hover:text-pp-glow">{p.name}</p>
      <p className="mt-0.5 text-[11px] opacity-60">
        {p.compareAt && <s className="mr-1 opacity-60">{thb(p.compareAt)}</s>}
        {thb(p.price)}{p.fit === "Oversize" ? ` · ${t("card.oversize")}` : ""}
      </p>
    </Link>
  );
}
