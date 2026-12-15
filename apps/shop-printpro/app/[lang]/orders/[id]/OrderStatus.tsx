"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import type { OrderView } from "@/lib/types";
import { thb } from "@/lib/format";
import { useI18n } from "@/components/I18n";
import { dateLocale } from "@/lib/i18n";
import type { MessageKey } from "@/content/i18n";

const LABEL: Record<OrderView["status"], { text: MessageKey; tone: string }> = {
  pending: { text: "o.st.pending", tone: "text-amber-300 border-amber-300/40" },
  paid: { text: "o.st.paid", tone: "text-emerald-300 border-emerald-300/40" },
  failed: { text: "o.st.failed", tone: "text-red-300 border-red-300/40" },
  expired: { text: "o.st.expired", tone: "text-red-300 border-red-300/40" },
  cancelled: { text: "o.st.cancelled", tone: "text-red-300 border-red-300/40" },
};

function Inner({ id, testMode, company }: { id: string; testMode: boolean; company: string }) {
  const key = useSearchParams().get("key") ?? "";
  const { t, href, lang } = useI18n();
  const [o, setO] = useState<OrderView | null>(null);
  const [err, setErr] = useState("");
  const [paying, setPaying] = useState(false);
  const url = `/api/orders/${encodeURIComponent(id)}/?key=${encodeURIComponent(key)}`;

  const load = useCallback(async () => {
    const r = await fetch(url, { cache: "no-store" });
    const d = await r.json();
    if (!r.ok) setErr(d.message || t("o.notFound"));
    else setO(d);
  }, [url, t]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (o?.status !== "pending") return;
    const t = setInterval(() => void load(), 4000); // waiting for PromptPay
    return () => clearInterval(t);
  }, [o?.status, load]);

  async function mockPay() {
    setPaying(true);
    const r = await fetch(`/api/orders/${encodeURIComponent(id)}/mock-pay/?key=${encodeURIComponent(key)}`, { method: "POST" });
    const d = await r.json();
    if (r.ok) setO(d); else setErr(d.message);
    setPaying(false);
  }

  if (err) return <p className="py-16 text-center opacity-70">{err}</p>;
  if (!o) return <p className="py-16 text-center opacity-50">{t("o.loading")}</p>;
  const s = LABEL[o.status];
  const qr = o.status === "pending" && o.payment.action.type === "qr" ? o.payment.action : null;

  return (
    <section className="mx-auto max-w-[760px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">{t("o.order", { id: o.id })}</p>
      <h1 className="label mb-3 text-[36px] leading-none md:text-[52px]">{o.status === "paid" ? t("o.thanks") : t("o.yourOrder")}</h1>
      <span className={`inline-block rounded-full border px-3 py-1 text-[13px] ${s.tone}`}>{t(s.text)}</span>

      {qr && (
        <div className="mt-8 flex flex-col items-center gap-3 border border-white/15 bg-coal p-6 text-center">
          <p className="label text-[15px]">{t("o.scan")}</p>
          <img src={qr.image} alt="PromptPay QR" className="h-[260px] w-[260px] bg-white p-2" />
          <p className="label text-[22px]">{thb(o.total)}</p>
          {qr.expiresAt && <p className="micro opacity-60">{t("o.payBy", { time: new Date(qr.expiresAt).toLocaleTimeString(dateLocale(lang), { hour: "2-digit", minute: "2-digit" }) })}</p>}
          {testMode && (
            <button onClick={mockPay} disabled={paying} className="label mt-2 rounded-full border border-amber-300/60 px-5 py-2 text-[12px] text-amber-300 hover:bg-amber-300 hover:text-black disabled:opacity-40">
              {paying ? "…" : t("o.simulate")}
            </button>
          )}
        </div>
      )}

      <div className="mt-8 border border-white/15">
        {o.items.map((i, n) => (
          <div key={n} className="flex items-center gap-3 border-b border-white/10 p-4 last:border-0">
            {i.image && <img src={i.image} alt="" className="h-14 w-14 bg-card object-cover" />}
            <div className="flex-1 text-[14px]"><p className="font-semibold">{i.name}</p><p className="opacity-60">{i.size} × {i.qty}</p></div>
            <span className="text-[14px]">{thb(i.price * i.qty)}</span>
          </div>
        ))}
        {(o.discount ?? 0) > 0 && <div className="flex justify-between px-4 pt-4 text-[14px] text-pp-glow"><span>{t("o.discount")}{o.coupon ? ` (${o.coupon.toUpperCase()})` : ""}</span><span>−{thb(o.discount!)}</span></div>}
        <div className="flex justify-between px-4 pt-4 text-[14px]"><span className="opacity-70">{t("co.shipping")}</span><span>{o.shipping ? thb(o.shipping) : t("co.free")}</span></div>
        <div className="label flex justify-between p-4 text-[15px]"><span>{t("co.total")}</span><span>{thb(o.total)}</span></div>
      </div>
      <p className="mt-4 text-[13px] opacity-60">{t("o.email", { email: o.customer.email, company })}</p>
      <p className="mt-2 text-[13px] opacity-60">{t("o.bookmark")}</p>
      <Link href={href("/")} className="label mt-8 inline-block rounded-full bg-pp px-6 py-3 text-[13px]">{t("o.back")}</Link>
    </section>
  );
}

export default function OrderStatus(p: { id: string; testMode: boolean; company: string }) {
  return <Suspense><Inner {...p} /></Suspense>;
}
