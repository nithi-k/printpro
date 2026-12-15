"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useCustomer } from "@/lib/useCustomer";
import { useI18n } from "@/components/I18n";
import type { PartnerMe } from "@/lib/types";

const input = "w-full border border-white/20 bg-transparent px-3 py-2.5 text-[15px] outline-none focus:border-pp";

// Join flow on /partner-program/: log in → apply → pending → approved (dashboard link).
export default function JoinPartner() {
  const c = useCustomer();
  const { t, href, lang } = useI18n();
  const [me, setMe] = useState<PartnerMe | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ artistName: "", phone: "", links: "", message: "", agree: false });

  useEffect(() => {
    if (c?.user) fetch("/api/me/partner/", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { status: "none" })).then(setMe);
  }, [c?.user]);

  if (!c || (c.user && !me)) return <p className="opacity-50">…</p>;
  if (!c.enabled) return <p className="text-white/70">{t("pp.closed")}</p>;
  if (!c.user) return (
    <div className="max-w-[560px]">
      <p className="mb-5 text-[15px] text-white/75">{t("pp.loginFirst")}</p>
      <button onClick={() => signIn("keycloak", { callbackUrl: href("/partner-program/#join") }, { ui_locales: lang })} className="label rounded-full bg-pp px-6 py-3 text-[13px] hover:brightness-110">{t("pp.login")}</button>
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch("/api/me/partner/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    setBusy(false);
    if (r?.ok) setMe(await r.json());
    else setErr((await r?.json().catch(() => null))?.message ?? t("pp.error"));
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="grid max-w-[640px] gap-4">
      {me?.status === "rejected" && <p className="border border-white/20 p-4 text-white/75">{t("pp.rejectedText")}</p>}
      <p className="text-[14px] text-white/60">{c.user.name} · {c.user.email}</p>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.artistName")} *</span><input required maxLength={120} value={f.artistName} onChange={set("artistName")} className={input} /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.phone")}</span><input type="tel" maxLength={40} value={f.phone} onChange={set("phone")} className={input} /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.links")}</span><textarea rows={2} maxLength={1000} value={f.links} onChange={set("links")} className={input} /></label>
      <label className="grid gap-1.5"><span className="micro font-bold text-white/60">{t("pp.message")}</span><textarea rows={4} maxLength={2000} value={f.message} onChange={set("message")} className={input} /></label>
      <label className="flex items-start gap-3 text-[14px] text-white/75"><input type="checkbox" required checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-1 accent-[#7b2fff]" />{t("pp.agree")}</label>
      {err && <p className="text-[14px] text-red-400">{err}</p>}
      <button disabled={busy} className="label justify-self-start rounded-full bg-pp px-6 py-3 text-[13px] hover:brightness-110 disabled:opacity-50">{busy ? t("pp.sending") : t("pp.submit")}</button>
    </form>
  );
}
