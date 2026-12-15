"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLogin } from "@/lib/login";
import { useCustomer } from "@/lib/useCustomer";
import { useI18n } from "@/components/I18n";
import type { PartnerMe } from "@/lib/types";

const DRAFT = "pp-apply-draft";
const input = "w-full border bg-transparent px-3 py-2.5 text-[15px] outline-none focus:border-pp";

// Join flow on /partner-program/: log in → apply → pending → approved (dashboard link).
export default function JoinPartner() {
  const c = useCustomer();
  const { t, href, lang } = useI18n();
  const login = useLogin((s) => s.login);
  const [me, setMe] = useState<PartnerMe | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ artistName: "", phone: "", links: "", requestedPct: "", message: "", agree: false });
  const [tried, setTried] = useState(false);
  const [relogin, setRelogin] = useState(false);
  useEffect(() => { // restore a draft saved before a forced re-login
    try { const d = sessionStorage.getItem(DRAFT); if (d) { setF(JSON.parse(d)); sessionStorage.removeItem(DRAFT); } } catch {}
  }, []);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (c?.user) fetch("/api/me/partner/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { status: "none" })).then(setMe);
  }, [c?.user]);

  if (!c || (c.user && !me)) return <p className="opacity-50">…</p>;
  if (!c.enabled) return <p className="text-white/70">{t("pp.closed")}</p>;
  if (!c.user) return (
    <div className="max-w-[560px]">
      <p className="mb-5 text-[15px] text-white/75">{t("pp.loginFirst")}</p>
      <button onClick={() => login(lang, href("/partner-program/#join"))} className="label rounded-full bg-pp px-6 py-3 text-[13px] hover:brightness-110">{t("pp.login")}</button>
    </div>
  );
  if (me?.status === "approved") return (
    <div className="max-w-[560px] border border-pp/60 p-6">
      <p className="label text-[20px]">{t("pp.approvedTitle")}</p>
      <p className="mt-2 text-white/75">{t("pp.approvedText")}</p>
      <Link href={href("/partner/")} className="label mt-5 inline-block rounded-full bg-pp px-6 py-3 text-[13px] hover:brightness-110">{t("pp.openDashboard")}</Link>
    </div>
  );
  if (me?.status === "pending") return (
    <div className="max-w-[560px] border border-white/20 p-6">
      <p className="label text-[20px]">{t("pp.pendingTitle")}</p>
      <p className="mt-2 text-white/75">{t("pp.pendingText", { name: me.artistName ?? "" })}</p>
    </div>
  );
  if (me?.status === "suspended") return <p className="text-white/75">{t("pp.suspendedText")}</p>;

  type K = "artistName" | "phone" | "links" | "requestedPct" | "message" | "agree";
  const errors: Partial<Record<K, string>> = {};
  if (!f.artistName.trim()) errors.artistName = t("pp.errRequired");
  if (!f.phone.trim()) errors.phone = t("pp.errRequired");
  else if (!validPhone(f.phone)) errors.phone = t("pp.errPhone");
  if (!f.links.trim()) errors.links = t("pp.errRequired");
  const pct = Number(f.requestedPct);
  if (!f.requestedPct.trim()) errors.requestedPct = t("pp.errRequired");
  else if (!(pct >= 1 && pct <= 100)) errors.requestedPct = t("pp.errPct");
  if (f.message.trim().length < 10) errors.message = f.message.trim() ? t("pp.errShort") : t("pp.errRequired");
  if (!f.agree) errors.agree = t("pp.errAgree");
  const order: K[] = ["artistName", "phone", "links", "requestedPct", "message", "agree"];
  const missing = order.filter((k) => errors[k]);
  const show = (k: K) => (tried || touched[k]) && errors[k];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missing.length) {
      // Button looks disabled until complete, but a click still explains what's missing.
      setTried(true);
      document.getElementById(`pp-${missing[0]}`)?.focus();
      return;
    }
    setBusy(true); setErr(""); setRelogin(false);
    const r = await fetch("/api/me/partner/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    setBusy(false);
    if (r?.ok) setMe(await r.json());
    else if (r?.status === 401) { // Keycloak session ended: keep the draft, ask to sign in again
      try { sessionStorage.setItem(DRAFT, JSON.stringify(f)); } catch {}
      setRelogin(true);
    }
    else setErr((await r?.json().catch(() => null))?.message ?? t("pp.error"));
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const blur = (k: K) => () => setTouched({ ...touched, [k]: true });
  const cls = (k: K) => `${input} ${show(k) ? "border-red-400" : "border-white/20"}`;
  const Err = ({ k }: { k: K }) => (show(k) ? <span id={`pp-${k}-err`} className="text-[12px] text-red-400">{errors[k]}</span> : null);
  const aria = (k: K) => ({ id: `pp-${k}`, "aria-invalid": Boolean(show(k)), "aria-describedby": show(k) ? `pp-${k}-err` : undefined, onBlur: blur(k) });
  const labels: Record<K, string> = { artistName: t("pp.artistName"), phone: t("pp.phone"), links: t("pp.links"), requestedPct: t("pp.requestedPct"), message: t("pp.message"), agree: t("pp.agreeShort") };

  return (
    <form onSubmit={submit} noValidate className="grid max-w-[640px] gap-4">
      {me?.status === "rejected" && <p className="border border-white/20 p-4 text-white/75">{t("pp.rejectedText")}</p>}
      <p className="text-[14px] text-white/60">{c.user.name} · {c.user.email}</p>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.artistName")} *</span><input {...aria("artistName")} maxLength={120} value={f.artistName} onChange={set("artistName")} className={cls("artistName")} /><Err k="artistName" /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.phone")} *</span><input {...aria("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="08X-XXX-XXXX" maxLength={20} value={f.phone} onChange={set("phone")} className={cls("phone")} /><Err k="phone" /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.links")} *</span><textarea {...aria("links")} rows={2} maxLength={1000} value={f.links} onChange={set("links")} className={cls("links")} /><Err k="links" /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.requestedPct")} *</span>
        <span className="flex items-center gap-2"><input {...aria("requestedPct")} type="number" inputMode="decimal" min={1} max={100} step="0.5" value={f.requestedPct} onChange={set("requestedPct")} className={`${cls("requestedPct")} max-w-[140px]`} /><span className="text-white/60">%</span></span>
        <span className="text-[12px] text-white/50">{t("pp.requestedPctHint")}</span><Err k="requestedPct" /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.message")} *</span><textarea {...aria("message")} rows={4} maxLength={2000} value={f.message} onChange={set("message")} className={cls("message")} /><Err k="message" /></label>
      <div className="grid gap-1.5">
        <label className="flex items-start gap-3 text-[14px] text-white/75"><input {...aria("agree")} type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-1 accent-[#7b2fff]" />{t("pp.agree")}</label>
        <Err k="agree" />
      </div>
      {tried && missing.length > 0 && (
        <div role="alert" className="border border-red-400/60 p-4 text-[14px] text-red-300">
          <p className="font-bold">{t("pp.errSummary")}</p>
          <ul className="mt-1 list-disc pl-5">{missing.map((k) => <li key={k}><button type="button" onClick={() => document.getElementById(`pp-${k}`)?.focus()} className="underline">{labels[k]}</button> — {errors[k]}</li>)}</ul>
        </div>
      )}
      {err && <p className="text-[14px] text-red-400">{err}</p>}
      {relogin && (
        <div role="alert" className="border border-red-400/60 p-4 text-[14px] text-red-300">
          <p>{t("pp.relogin")}</p>
          <button type="button" onClick={() => login(lang, href("/partner-program/#join"))} className="label mt-3 rounded-full bg-pp px-5 py-2 text-[12px] text-white hover:brightness-110">{t("acc.login")}</button>
        </div>
      )}
      <button disabled={busy} aria-disabled={missing.length > 0} className={`label justify-self-start rounded-full px-6 py-3 text-[13px] transition ${missing.length ? "cursor-not-allowed bg-white/15 text-white/50" : "bg-pp hover:brightness-110"} disabled:opacity-50`}>{busy ? t("pp.sending") : t("pp.submit")}</button>
    </form>
  );
}

/** Thai numbers (0X… 9–10 digits, or +66…) or any international number in +country format. Spaces, dashes and brackets are fine. */
export function validPhone(v: string) {
  const d = v.replace(/[\s\-().]/g, "");
  return /^0\d{8,9}$/.test(d) || /^\+66\d{8,9}$/.test(d) || /^\+(?!66)[1-9]\d{7,14}$/.test(d);
}
