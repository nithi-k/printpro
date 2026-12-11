"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import type { OrderView } from "@/lib/types";
import { thb } from "@/lib/format";

const LABEL: Record<OrderView["status"], { th: string; tone: string }> = {
  pending: { th: "รอชำระเงิน", tone: "text-amber-300 border-amber-300/40" },
  paid: { th: "ชำระเงินแล้ว", tone: "text-emerald-300 border-emerald-300/40" },
  failed: { th: "ชำระเงินไม่สำเร็จ", tone: "text-red-300 border-red-300/40" },
  expired: { th: "หมดเวลาชำระเงิน", tone: "text-red-300 border-red-300/40" },
  cancelled: { th: "ยกเลิกแล้ว", tone: "text-red-300 border-red-300/40" },
};

function Inner({ id, testMode, company }: { id: string; testMode: boolean; company: string }) {
  const key = useSearchParams().get("key") ?? "";
  const [o, setO] = useState<OrderView | null>(null);
  const [err, setErr] = useState("");
  const [paying, setPaying] = useState(false);
  const url = `/api/orders/${encodeURIComponent(id)}/?key=${encodeURIComponent(key)}`;

  const load = useCallback(async () => {
    const r = await fetch(url, { cache: "no-store" });
    const d = await r.json();
    if (!r.ok) setErr(d.message || "ไม่พบคำสั่งซื้อ");
    else setO(d);
  }, [url]);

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
  if (!o) return <p className="py-16 text-center opacity-50">กำลังโหลด…</p>;
  const s = LABEL[o.status];
  const qr = o.status === "pending" && o.payment.action.type === "qr" ? o.payment.action : null;

  return (
    <section className="mx-auto max-w-[760px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">ORDER {o.id}</p>
      <h1 className="label mb-3 text-[36px] leading-none md:text-[52px]">{o.status === "paid" ? "ขอบคุณสำหรับคำสั่งซื้อ" : "คำสั่งซื้อของคุณ"}</h1>
      <span className={`inline-block rounded-full border px-3 py-1 text-[13px] ${s.tone}`}>{s.th}</span>

      {qr && (
        <div className="mt-8 flex flex-col items-center gap-3 border border-white/15 bg-coal p-6 text-center">
          <p className="label text-[15px]">สแกนเพื่อจ่ายด้วย PromptPay</p>
          <img src={qr.image} alt="PromptPay QR" className="h-[260px] w-[260px] bg-white p-2" />
          <p className="label text-[22px]">{thb(o.total)}</p>
          {qr.expiresAt && <p className="micro opacity-60">ชำระภายใน {new Date(qr.expiresAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} · หน้านี้อัปเดตเองเมื่อจ่ายแล้ว</p>}
          {testMode && (
            <button onClick={mockPay} disabled={paying} className="label mt-2 rounded-full border border-amber-300/60 px-5 py-2 text-[12px] text-amber-300 hover:bg-amber-300 hover:text-black disabled:opacity-40">
              {paying ? "…" : "จำลองว่าจ่ายแล้ว (โหมดทดสอบ)"}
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
        <div className="flex justify-between px-4 pt-4 text-[14px]"><span className="opacity-70">ค่าจัดส่ง</span><span>{o.shipping ? thb(o.shipping) : "ฟรี"}</span></div>
        <div className="label flex justify-between p-4 text-[15px]"><span>รวมทั้งหมด</span><span>{thb(o.total)}</span></div>
      </div>
      <p className="mt-4 text-[13px] opacity-60">อีเมลผู้สั่งซื้อ {o.customer.email} · ขายโดย {company}</p>
      <p className="mt-2 text-[13px] opacity-60">เก็บลิงก์หน้านี้ไว้เพื่อติดตามสถานะคำสั่งซื้อ</p>
      <Link href="/" className="label mt-8 inline-block rounded-full bg-pp px-6 py-3 text-[13px]">กลับไปหน้าร้าน</Link>
    </section>
  );
}

export default function OrderStatus(p: { id: string; testMode: boolean; company: string }) {
  return <Suspense><Inner {...p} /></Suspense>;
}
