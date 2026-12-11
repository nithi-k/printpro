"use client";
import { useEffect, useState } from "react";

export type Customer = { enabled: boolean; user: { name: string; email: string } | null };

/** Who is logged in (Keycloak), without exposing tokens to the browser. */
export function useCustomer() {
  const [c, setC] = useState<Customer | null>(null);
  useEffect(() => {
    fetch("/api/me/", { cache: "no-store" }).then((r) => r.json()).then(setC).catch(() => setC({ enabled: false, user: null }));
  }, []);
  return c;
}
