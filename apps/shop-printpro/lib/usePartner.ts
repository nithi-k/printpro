"use client";
import { useEffect, useState } from "react";
import { useCustomer } from "@/lib/useCustomer";
import type { PartnerMe } from "@/lib/types";

// The signed-in customer's partner status, fetched once per account and shared by every caller.
let cache: { email: string; p: Promise<PartnerMe> } | null = null;

export function usePartner(): PartnerMe["status"] | null {
  const c = useCustomer();
  const [status, setStatus] = useState<PartnerMe["status"] | null>(null);
  const email = c?.user?.email ?? "";
  useEffect(() => {
    if (!email) { setStatus(c ? "none" : null); return; }
    if (cache?.email !== email) cache = { email, p: fetch("/api/me/partner/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { status: "none" })).catch(() => ({ status: "none" })) };
    let live = true;
    cache.p.then((m) => live && setStatus(m.status));
    return () => { live = false; };
  }, [email, c]);
  return status;
}
