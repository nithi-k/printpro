"use client";
import { useState } from "react";
import { CONTACT } from "@/lib/b2b";

const TYPES = ["เสื้อยืด / เสื้อผ้า", "หมวก", "แอ็กเซสซอรี / ของที่ระลึก", "พิมพ์สดหน้างาน (Live Print)", "OEM ทั้งไลน์สินค้า"];
const QTY = ["50–100", "100–500", "500–2,000", "2,000–10,000", "10,000+"];

/* No backend: builds the brief, then sends it by email (prefilled) or copies it for LINE. */
export default function QuoteForm() {
  const [f, setF] = useState({ name: "", company: "", phone: "", email: "", qty: "", date: "", details: "" });
  const [types, setTypes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const brief = [
    "ขอใบเสนอราคา — PrintPro Merch Production",
    `ชื่อ: ${f.name}`, `บริษัท/แบรนด์: ${f.company}`, `โทร: ${f.phone}`, `อีเมล: ${f.email}`,
    `ประเภทงาน: ${types.join(", ") || "-"}`, `จำนวนโดยประมาณ: ${f.qty || "-"} ชิ้น`, `ต้องการรับงานภายใน: ${f.date || "-"}`,
    `รายละเอียด: ${f.details || "-"}`,
  ].join("\n");
  const ready = f.name && (f.phone || f.email);
  const field = "w-full border border-white/20 bg-black px-3 py-2.5 text-[14px] outline-none transition focus:border-pp";

  return (
    <form onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`ขอใบเสนอราคา — ${f.company || f.name}`)}&body=${encodeURIComponent(brief)}`; }} className="grid gap-3 md:grid-cols-2">
      <input required placeholder="ชื่อผู้ติดต่อ *" value={f.name} onChange={set("name")} className={field} />
      <input placeholder="บริษัท / แบรนด์ / อีเวนต์" value={f.company} onChange={set("company")} className={field} />
      <input type="tel" placeholder="เบอร์โทร" value={f.phone} onChange={set("phone")} className={field} />
      <input type="email" placeholder="อีเมล" value={f.email} onChange={set("email")} className={field} />
      <div className="md:col-span-2">
        <p className="micro mb-2 font-bold text-pp-glow">ประเภทงาน</p>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => {
            const on = types.includes(t);
            return (
              <button type="button" key={t} onClick={() => setTypes(on ? types.filter((x) => x !== t) : [...types, t])}
                className={`rounded-full border px-3 py-1.5 text-[12px] transition ${on ? "border-pp bg-pp" : "border-white/30 hover:border-pp"}`}>{t}</button>
            );
          })}
        </div>
      </div>
      <select value={f.qty} onChange={set("qty")} className={field}>
        <option value="">จำนวนโดยประมาณ (ชิ้น)</option>
        {QTY.map((q) => <option key={q} value={q}>{q}</option>)}
      </select>
      <input type="date" value={f.date} onChange={set("date")} className={`${field} [color-scheme:dark]`} aria-label="ต้องการรับงานภายใน" />
      <textarea rows={4} placeholder="รายละเอียดงาน เช่น เทคนิคการพิมพ์ สีเสื้อ จุดพิมพ์ ลิงก์ไฟล์ลาย" value={f.details} onChange={set("details")} className={`${field} md:col-span-2`} />
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <button disabled={!ready} className="label rounded-full bg-pp px-6 py-3 text-[13px] shadow-[0_6px_24px_rgba(123,47,255,.35)] transition hover:brightness-110 disabled:opacity-40">ส่งทางอีเมล</button>
        <button type="button" disabled={!ready}
          onClick={async () => { try { await navigator.clipboard.writeText(brief); setCopied(true); } catch {} window.open(CONTACT.line, "_blank", "noopener"); }}
          className="label rounded-full border border-white/40 px-6 py-3 text-[13px] transition hover:border-pp hover:text-pp-glow disabled:opacity-40">
          {copied ? "คัดลอกแล้ว — วางในแชท LINE ได้เลย" : "คัดลอก & เปิด LINE"}
        </button>
      </div>
      <p className="micro opacity-50 md:col-span-2">กรอกชื่อ และเบอร์โทรหรืออีเมลอย่างน้อยหนึ่งช่อง · ทีมงานจะติดต่อกลับเพื่อคุยรายละเอียดและออกใบเสนอราคา</p>
    </form>
  );
}
