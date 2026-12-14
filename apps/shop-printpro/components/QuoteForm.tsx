"use client";
import { useState } from "react";
import { CONTACT } from "@/lib/b2b";

const TYPES = ["T-shirts / apparel", "Headwear", "Accessories / souvenirs", "Live printing at events", "Full OEM product line"];
const QTY = ["50–100", "100–500", "500–2,000", "2,000–10,000", "10,000+"];

/* No backend: builds the brief, then sends it by email (prefilled) or copies it for LINE. */
export default function QuoteForm() {
  const [f, setF] = useState({ name: "", company: "", phone: "", email: "", qty: "", date: "", details: "" });
  const [types, setTypes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const brief = [
    "Quote request — PrintPro Merch Partner",
    `Name: ${f.name}`, `Company / brand: ${f.company}`, `Phone: ${f.phone}`, `Email: ${f.email}`,
    `Type of work: ${types.join(", ") || "-"}`, `Estimated quantity: ${f.qty || "-"} pcs`, `Needed by: ${f.date || "-"}`,
    `Details: ${f.details || "-"}`,
  ].join("\n");
  const ready = f.name && (f.phone || f.email);
  const field = "w-full border border-white/20 bg-black px-3 py-2.5 text-[14px] outline-none transition focus:border-pp";

  return (
    <form onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request — ${f.company || f.name}`)}&body=${encodeURIComponent(brief)}`; }} className="grid gap-3 md:grid-cols-2">
      <input required placeholder="Contact name *" value={f.name} onChange={set("name")} className={field} />
      <input placeholder="Company / brand / event" value={f.company} onChange={set("company")} className={field} />
      <input type="tel" placeholder="Phone" value={f.phone} onChange={set("phone")} className={field} />
      <input type="email" placeholder="Email" value={f.email} onChange={set("email")} className={field} />
      <div className="md:col-span-2">
        <p className="micro mb-2 font-bold text-pp-glow">Type of work</p>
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
        <option value="">Estimated quantity (pcs)</option>
        {QTY.map((q) => <option key={q} value={q}>{q}</option>)}
      </select>
      <input type="date" value={f.date} onChange={set("date")} className={`${field} [color-scheme:dark]`} aria-label="Needed by" />
      <textarea rows={4} placeholder="Job details — e.g. print technique, garment colour, print positions, link to artwork" value={f.details} onChange={set("details")} className={`${field} md:col-span-2`} />
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <button disabled={!ready} className="label rounded-full bg-pp px-6 py-3 text-[13px] shadow-[0_6px_24px_rgba(123,47,255,.35)] transition hover:brightness-110 disabled:opacity-40">SEND BY EMAIL</button>
        <button type="button" disabled={!ready}
          onClick={async () => { try { await navigator.clipboard.writeText(brief); setCopied(true); } catch {} window.open(CONTACT.line, "_blank", "noopener"); }}
          className="label rounded-full border border-white/40 px-6 py-3 text-[13px] transition hover:border-pp hover:text-pp-glow disabled:opacity-40">
          {copied ? "Copied — paste it in the LINE chat" : "COPY & OPEN LINE"}
        </button>
      </div>
      <p className="micro opacity-50 md:col-span-2">Enter your name and a phone number or email · our team will get back to you to discuss details and send a quote.</p>
    </form>
  );
}
