"use client";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import type { OrderView, PaymentMethod, StoreConfig } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useCustomer } from "@/lib/useCustomer";
import { thb } from "@/lib/format";
import { shippingFee } from "@cbg/commerce-sdk";

declare global {
  interface Window {
    Omise?: {
      setPublicKey(k: string): void;
      createToken(type: "card", card: Record<string, string>, cb: (status: number, res: { id?: string; message?: string }) => void): void;
    };
  }
}

const METHOD: Record<PaymentMethod, { title: string; note: string }> = {
  promptpay: { title: "PromptPay QR", note: "Scan with any Thai banking app" },
  card: { title: "Credit / debit card", note: "Visa · Mastercard · JCB" },
  mock: { title: "Test payment", note: "For testing only — no real charge" },
};
const field = "w-full border border-white/20 bg-black px-3 py-2.5 text-[14px] outline-none transition focus:border-pp";

export default function CheckoutForm({ config }: { config: StoreConfig }) {
  const router = useRouter();
  const { lines, clear } = useStore();
  const customer = useCustomer();
  const [mounted, setMounted] = useState(false);
  const methods = config.payments.methods.filter((m) => m !== "mock" || config.payments.testMode);
  const [method, setMethod] = useState<PaymentMethod>(methods[0] ?? "promptpay");
  const [f, setF] = useState({ name: "", email: "", phone: "", line1: "", line2: "", district: "", city: "", province: "", postcode: "", note: "" });
  const [card, setCard] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (customer?.user) setF((x) => ({ ...x, name: x.name || customer.user!.name, email: x.email || customer.user!.email }));
  }, [customer]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const ship = shippingFee(config.shipping, sub, lines.reduce((a, l) => a + l.qty, 0));
  const freeLeft = config.shipping.freeOver > 0 ? Math.max(0, config.shipping.freeOver - sub) : 0;
  const demoItems = lines.some((l) => l.id <= 0);
  const realCard = method === "card" && Boolean(config.payments.omisePublicKey);

  async function cardToken(): Promise<string> {
    const [m, y] = card.exp.split("/").map((s) => s.trim());
    return new Promise((resolve, reject) => {
      if (!window.Omise) return reject(new Error("Card payment failed to load. Please refresh the page."));
      window.Omise.setPublicKey(config.payments.omisePublicKey!);
      window.Omise.createToken("card", {
        name: card.name, number: card.number.replace(/\s/g, ""), expiration_month: m, expiration_year: y?.length === 2 ? `20${y}` : y, security_code: card.cvc,
      }, (status, res) => (status === 200 && res.id ? resolve(res.id) : reject(new Error(res.message || "Please check your card details."))));
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const token = realCard ? await cardToken() : undefined;
      const res = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.id, size: l.size, qty: l.qty })),
          customer: { name: f.name, email: f.email, phone: f.phone },
          shipping: { name: f.name, phone: f.phone, line1: f.line1, line2: f.line2, district: f.district, city: f.city, province: f.province, postcode: f.postcode, country: "TH" },
          note: f.note,
          payment: { method, token },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order failed. Please try again.");
      const order = data as OrderView;
      clear();
      if (order.payment.action.type === "redirect") window.location.href = order.payment.action.url;
      else router.push(`/orders/${order.id}/?key=${encodeURIComponent(order.key)}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (!mounted) return null;
  if (!lines.length)
    return (
      <div className="py-10">
        <p className="mb-6 opacity-70">Your cart is empty.</p>
        <Link href="/collections/rock-alarm-2027/" className="label rounded-full bg-pp px-6 py-3 text-[13px]">SHOP NOW</Link>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_380px]">
      {realCard && <Script src="https://cdn.omise.co/omise.js" strategy="afterInteractive" />}
      <div className="space-y-8">
        {customer?.enabled && (
          <div className="flex items-center justify-between border border-white/15 px-4 py-3 text-[14px]">
            {customer.user ? <span>Logged in as <b>{customer.user.email}</b></span> : <span className="opacity-70">Have an account? Log in to keep your order history.</span>}
            {!customer.user && <button type="button" onClick={() => signIn("keycloak")} className="label text-[12px] underline hover:text-pp-glow">LOG IN</button>}
          </div>
        )}
        <fieldset className="grid gap-3 md:grid-cols-2">
          <legend className="label mb-3 text-[15px]">Contact</legend>
          <input required placeholder="Full name *" autoComplete="name" value={f.name} onChange={set("name")} className={`${field} md:col-span-2`} />
          <input required type="email" placeholder="Email *" autoComplete="email" value={f.email} onChange={set("email")} className={field} />
          <input required type="tel" placeholder="Phone *" autoComplete="tel" value={f.phone} onChange={set("phone")} className={field} />
        </fieldset>
        <fieldset className="grid gap-3 md:grid-cols-2">
          <legend className="label mb-3 text-[15px]">Shipping address</legend>
          <input required placeholder="House no. / building / street *" autoComplete="address-line1" value={f.line1} onChange={set("line1")} className={`${field} md:col-span-2`} />
          <input placeholder="Soi / village (optional)" autoComplete="address-line2" value={f.line2} onChange={set("line2")} className={`${field} md:col-span-2`} />
          <input placeholder="Sub-district (Khwaeng / Tambon)" value={f.district} onChange={set("district")} className={field} />
          <input required placeholder="District (Khet / Amphoe) *" autoComplete="address-level2" value={f.city} onChange={set("city")} className={field} />
          <input required placeholder="Province *" autoComplete="address-level1" value={f.province} onChange={set("province")} className={field} />
          <input required placeholder="Postcode *" inputMode="numeric" pattern="\d{5}" maxLength={5} autoComplete="postal-code" value={f.postcode} onChange={set("postcode")} className={field} />
          <textarea rows={2} placeholder="Note to the shop (optional)" value={f.note} onChange={set("note")} className={`${field} md:col-span-2`} />
        </fieldset>
        <fieldset>
          <legend className="label mb-3 text-[15px]">Payment</legend>
          <div className="grid gap-2">
            {methods.map((m) => (
              <label key={m} className={`flex cursor-pointer items-center gap-3 border px-4 py-3 transition ${method === m ? "border-pp bg-pp/10" : "border-white/20 hover:border-white/50"}`}>
                <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-[#7b2fff]" />
                <span className="flex-1"><b className="block text-[14px]">{METHOD[m].title}</b><span className="text-[12px] opacity-60">{METHOD[m].note}</span></span>
              </label>
            ))}
          </div>
          {realCard && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <input required placeholder="Name on card" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className={`${field} col-span-2`} />
              <input required placeholder="Card number" inputMode="numeric" autoComplete="cc-number" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} className={`${field} col-span-2`} />
              <input required placeholder="MM/YY" autoComplete="cc-exp" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} className={field} />
              <input required placeholder="CVC" inputMode="numeric" autoComplete="cc-csc" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} className={field} />
              <p className="micro col-span-2 opacity-50">Card details go straight to Omise — we never see or store your card number.</p>
            </div>
          )}
          {config.payments.testMode && (
            <p className="micro mt-3 text-amber-300">Test mode — {config.payments.omisePublicKey ? "use Omise test cards" : "PromptPay and card are simulated, no real charge"}</p>
          )}
        </fieldset>
      </div>

      <aside className="h-fit border border-white/15 bg-coal p-5 lg:sticky lg:top-24">
        <p className="label mb-4 text-[15px]">Order summary</p>
        <ul className="mb-4 space-y-3">
          {lines.map((l) => (
            <li key={l.slug + l.size} className="flex gap-3">
              <img src={l.image} alt="" className="h-16 w-16 shrink-0 bg-card object-cover" />
              <div className="flex-1 text-[13px]"><p className="font-semibold leading-tight">{l.name}</p><p className="opacity-60">{l.size} × {l.qty}</p></div>
              <span className="text-[13px]">{thb(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1.5 border-t border-white/10 pt-4 text-[14px]">
          <div className="flex justify-between"><span className="opacity-70">Subtotal</span><span>{thb(sub)}</span></div>
          <div className="flex justify-between"><span className="opacity-70">Shipping</span><span>{ship ? thb(ship) : "Free"}</span></div>
          {ship > 0 && freeLeft > 0 && <p className="micro text-pp-glow">Add {thb(freeLeft)} more for free shipping</p>}
        </div>
        <div className="label mt-3 flex justify-between border-t border-white/10 pt-3 text-[15px]"><span>Total</span><span>{thb(sub + ship)}</span></div>
        <p className="micro mt-1 opacity-50">Final price is confirmed when you place the order.</p>
        {error && <p className="mt-4 border border-red-500/50 bg-red-500/10 px-3 py-2 text-[13px] text-red-300">{error}</p>}
        {demoItems && <p className="mt-4 text-[13px] text-amber-300">Your cart has sample items — remove them and add products again.</p>}
        <button disabled={busy || demoItems} className="label mt-5 w-full rounded-full bg-pp py-3.5 text-[13px] text-white transition hover:bg-white hover:text-black disabled:opacity-40">
          {busy ? "Processing…" : "PLACE ORDER & PAY"}
        </button>
        <p className="micro mt-3 text-center opacity-50">Sold by {config.company.legalName || config.company.name}</p>
      </aside>
    </form>
  );
}
