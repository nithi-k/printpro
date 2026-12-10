"use client";
import Link from "next/link";
import { thb, type Product } from "@/lib/catalog";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/products/${p.slug}/`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-card ring-1 ring-transparent transition group-hover:ring-pp">
        {p.badge && <span className="absolute right-3 top-3 z-10 bg-pp px-1.5 py-[3px] text-[9px] font-bold">{p.badge}</span>}
        <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
      </div>
      <p className="label mt-2.5 text-[12px] leading-tight group-hover:text-pp-glow">{p.name}</p>
      <p className="mt-0.5 text-[11px] opacity-60">{thb(p.price)}{p.fit === "Oversize" ? " · Oversize" : ""}</p>
    </Link>
  );
}
