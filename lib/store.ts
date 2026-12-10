"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Line = { slug: string; option: string; qty: number };

type State = {
  lines: Line[];
  cartOpen: boolean;
  menuOpen: boolean;
  subscribeOpen: boolean;
  searchOpen: boolean;
  set: (s: Partial<Pick<State, "cartOpen" | "menuOpen" | "subscribeOpen" | "searchOpen">>) => void;
  add: (slug: string, option: string) => void;
  qty: (slug: string, option: string, qty: number) => void;
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      lines: [],
      cartOpen: false,
      menuOpen: false,
      subscribeOpen: false,
      searchOpen: false,
      set: (s) => set(s),
      add: (slug, option) =>
        set((s) => {
          const hit = s.lines.find((l) => l.slug === slug && l.option === option);
          return {
            cartOpen: true,
            lines: hit ? s.lines.map((l) => (l === hit ? { ...l, qty: l.qty + 1 } : l)) : [...s.lines, { slug, option, qty: 1 }],
          };
        }),
      qty: (slug, option, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (l.slug === slug && l.option === option ? { ...l, qty } : l)).filter((l) => l.qty > 0) })),
    }),
    { name: "ra27-cart", partialize: (s) => ({ lines: s.lines }) }
  )
);
