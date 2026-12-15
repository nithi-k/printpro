"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, Product } from "./types";

type State = {
  lines: CartLine[];
  cartOpen: boolean;
  menuOpen: boolean;
  subscribeOpen: boolean;
  searchOpen: boolean;
  /** Product shown in the quick-view sheet */
  quick: Product | null;
  set: (s: Partial<Pick<State, "cartOpen" | "menuOpen" | "subscribeOpen" | "searchOpen" | "quick">>) => void;
  add: (p: Product, size: string, qty?: number) => void;
  qty: (slug: string, size: string, qty: number) => void;
  clear: () => void;
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      lines: [],
      cartOpen: false,
      menuOpen: false,
      subscribeOpen: false,
      searchOpen: false,
      quick: null,
      set: (s) => set(s),
      add: (p, size, n = 1) =>
        set((s) => {
          const hit = s.lines.find((l) => l.slug === p.slug && l.size === size);
          const lines = hit
            ? s.lines.map((l) => (l === hit ? { ...l, qty: l.qty + n, price: p.price, id: p.id } : l))
            : [...s.lines, { id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, fit: p.fit, size, qty: n }];
          return { cartOpen: true, lines };
        }),
      qty: (slug, size, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (l.slug === slug && l.size === size ? { ...l, qty } : l)).filter((l) => l.qty > 0) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "pp-cart-v2", partialize: (s) => ({ lines: s.lines }) }
  )
);
