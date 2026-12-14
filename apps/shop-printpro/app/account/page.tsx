"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import type { OrderView } from "@/lib/types";
import { useCustomer } from "@/lib/useCustomer";
import { thb } from "@/lib/format";

// Customer account (Keycloak login): order history across this store.
export default function Account() {
  const c = useCustomer();
  const [orders, setOrders] = useState<OrderView[] | null>(null);
  useEffect(() => {
    if (c?.user) fetch("/api/me/orders/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).then(setOrders);
  }, [c?.user]);

  return (
    <section className="mx-auto max-w-[860px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">ACCOUNT</p>
      <h1 className="label mb-8 text-[36px] leading-none md:text-[56px]">My account</h1>
      {!c ? <p className="opacity-50">Loading…</p>
        : !c.enabled ? <p className="opacity-70">Accounts are not open yet — check out as a guest and follow your order from the link on the confirmation page.</p>
        : !c.user ? (
          <button onClick={() => signIn("keycloak")} className="label rounded-full bg-pp px-6 py-3 text-[13px]">LOG IN / SIGN UP</button>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between border border-white/15 px-4 py-3">
              <span>{c.user.name} · <span className="opacity-60">{c.user.email}</span></span>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="label text-[12px] underline hover:text-pp-glow">LOG OUT</button>
            </div>
            <p className="label mb-3 text-[15px]">Orders</p>
            {!orders ? <p className="opacity-50">Loading…</p> : !orders.length ? <p className="opacity-60">No orders yet.</p> : (
              <ul className="border border-white/15">
                {orders.map((o) => (
                  <li key={o.id} className="border-b border-white/10 last:border-0">
                    <Link href={`/orders/${o.id}/?key=${encodeURIComponent(o.key)}`} className="flex items-center justify-between p-4 hover:bg-white/5">
                      <span><b>{o.id}</b> <span className="opacity-60">· {new Date(o.createdAt).toLocaleDateString("en-GB")}</span></span>
                      <span>{thb(o.total)} · {o.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
    </section>
  );
}
