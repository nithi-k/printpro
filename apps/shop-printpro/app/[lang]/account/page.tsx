"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useLogin } from "@/lib/login";
import type { OrderView, PartnerMe } from "@/lib/types";
import { useCustomer } from "@/lib/useCustomer";
import { thb } from "@/lib/format";
import { useI18n } from "@/components/I18n";
import { dateLocale } from "@/lib/i18n";

// Customer account (Keycloak login): order history across this store.
// Log out of the shop AND Keycloak, so the next login can pick a different account.
async function logout(to: string) {
  const r = await fetch(`/api/logout/?to=${encodeURIComponent(to)}`, { cache: "no-store" }).then((x) => x.json()).catch(() => null);
  await signOut({ redirect: false });
  location.href = r?.url ?? to;
}

export default function Account() {
  const c = useCustomer();
  const { t, href, lang } = useI18n();
  const login = useLogin((s) => s.login);
  const [orders, setOrders] = useState<OrderView[] | null>(null);
  const [partner, setPartner] = useState<PartnerMe | null>(null);
  useEffect(() => {
    if (!c?.user) return;
    fetch("/api/me/orders/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).then(setOrders);
    fetch("/api/me/partner/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(setPartner).catch(() => {});
  }, [c?.user]);

  return (
    <section className="mx-auto max-w-[860px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">{t("acc.eyebrow")}</p>
      <h1 className="label mb-8 text-[36px] leading-none md:text-[56px]">{t("acc.title")}</h1>
      {!c ? <p className="opacity-50">{t("o.loading")}</p>
        : !c.enabled ? <p className="opacity-70">{t("acc.closed")}</p>
        : !c.user ? (
          <button onClick={() => login(lang)} className="label rounded-full bg-pp px-6 py-3 text-[13px]">{t("acc.login")}</button>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between border border-white/15 px-4 py-3">
              <span>{c.user.name} · <span className="opacity-60">{c.user.email}</span></span>
              <button onClick={() => logout(href("/"))} className="label text-[12px] underline hover:text-pp-glow">{t("acc.logout")}</button>
            </div>
            {partner?.status === "approved" && (
              <Link href={href("/partner/")} className="mb-8 flex items-center justify-between border border-pp/60 px-4 py-3 hover:bg-pp/10">
                <span className="label text-[14px]">{t("nav.partnerDashboard")}{partner.artistName ? ` · ${partner.artistName}` : ""}</span><span className="text-pp-glow">→</span>
              </Link>
            )}
            <p className="label mb-3 text-[15px]">{t("acc.orders")}</p>
            {!orders ? <p className="opacity-50">{t("o.loading")}</p> : !orders.length ? <p className="opacity-60">{t("acc.noOrders")}</p> : (
              <ul className="border border-white/15">
                {orders.map((o) => (
                  <li key={o.id} className="border-b border-white/10 last:border-0">
                    <Link href={href(`/orders/${o.id}/?key=${encodeURIComponent(o.key)}`)} className="flex items-center justify-between p-4 hover:bg-white/5">
                      <span><b>{o.id}</b> <span className="opacity-60">· {new Date(o.createdAt).toLocaleDateString(dateLocale(lang))}</span></span>
                      <span>{thb(o.total)} · {t(`o.st.${o.status}` as const)}</span>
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
