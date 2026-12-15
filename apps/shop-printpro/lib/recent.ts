"use client";
import { useEffect, useState } from "react";
import type { Product } from "./types";

/* Recently viewed products — kept only in this browser (localStorage), newest first. */
const KEY = "pp-recent";
const MAX = 12;
const EVENT = "pp-recent";

function read(): Product[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Product[]; } catch { return []; }
}

export function pushRecent(p: Product) {
  try {
    const list = [p, ...read().filter((x) => x.slug !== p.slug)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(list));
    dispatchEvent(new Event(EVENT));
  } catch {}
}

export function useRecent(exclude?: string) {
  const [list, setList] = useState<Product[]>([]);
  useEffect(() => {
    const load = () => setList(read().filter((x) => x.slug !== exclude));
    load();
    addEventListener(EVENT, load);
    addEventListener("storage", load);
    return () => { removeEventListener(EVENT, load); removeEventListener("storage", load); };
  }, [exclude]);
  return list;
}
