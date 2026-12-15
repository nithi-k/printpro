"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLogin } from "@/lib/login";
import { useCustomer } from "@/lib/useCustomer";
import { useI18n } from "@/components/I18n";
import { dateLocale } from "@/lib/i18n";
import { thb } from "@/lib/format";
import type { PartnerSales } from "@/lib/types";

// Bangkok calendar day, YYYY-MM-DD.
const today = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const minus = (d: string, days: number) => new Date(Date.parse(d) - days * 86400_000).toISOString().slice(0, 10);

type Range = { from: string; to: string };

export default function PartnerDashboard() {
  const c = useCustomer();
  const { t, href, lang } = useI18n();
  const login = useLogin((s) => s.login);
  const [range, setRange] = useState<Range>(() => ({ from: minus(today(), 29), to: today() }));
  const [data, setData] = useState<PartnerSales | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "denied" | "error">("loading");

  const load = useCallback((r: Range) => {
    setState("loading");
    fetch(`/api/me/partner/sales/?from=${r.from}&to=${r.to}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) return setState("denied");
        if (!res.ok) return setState("error");
        setData(await res.json()); setState("ok");
      })
      .catch(() => setState("error"));
  }, []);
  useEffect(() => { if (c?.user) load(range); }, [c?.user, range, load]);

  const presets: [string, Range][] = [
    [t("pd.range7"), { from: minus(today(), 6), to: today() }],
    [t("pd.range30"), { from: minus(today(), 29), to: today() }],
    [t("pd.range90"), { from: minus(today(), 89), to: today() }],
    [t("pd.rangeYear"), { from: today().slice(0, 4) + "-01-01", to: today() }],
  ];

  const shell = (body: React.ReactNode) => (
    <section className="mx-auto max-w-[1100px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">{t("pd.eyebrow")}{data && state !== "denied" ? ` · ${data.artistName}` : ""}</p>
      <h1 className="label mb-8 text-[36px] leading-none md:text-[56px]">{t("pd.title")}</h1>
      {body}
    </section>
  );

  if (!c) return shell(<p className="opacity-50">…</p>);
  if (!c.user) return shell(
    <button onClick={() => login(lang, href("/partner/"))} className="label rounded-full bg-pp px-6 py-3 text-[13px]">{t("acc.login")}</button>,
  );
  if (state === "denied") return shell(
    <div><p className="text-white/75">{t("pd.notPartner")}</p>
      <Link href={href("/partner-program/")} className="label mt-5 inline-block rounded-full bg-pp px-6 py-3 text-[13px]">{t("pd.learnMore")}</Link></div>,
  );
  if (state === "error" && !data) return shell(<p className="text-red-400">{t("pp.error")}</p>);
  if (!data) return shell(<p className="opacity-50">…</p>);

  const csv = () => {
    const rows = [["date", "units", "sales"], ...data.byDay.map((d) => [d.date, d.units, d.sales]), [], ["product", "collection", "units", "sales"],
      ...data.byProduct.map((p) => [p.name, p.collection, p.units, p.sales]), [], ["size", "units"], ...data.bySize.map((s) => [s.size, s.units])];
    const blob = new Blob(["﻿" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `printpro-partner-${data.from}_${data.to}.csv`; a.click();
  };

  return shell(
    <div className={state === "loading" ? "opacity-60 transition" : "transition"}>
      <div className="mb-6 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="micro mr-1 font-bold text-white/50">{t("pd.collections")}:</span>
        {data.collections.map((col) => (
          <Link key={col.slug} href={href(`/collections/${col.slug}/`)} className="label rounded-full border border-white/25 px-3 py-1 text-[12px] hover:border-pp hover:text-pp-glow">{col.name}</Link>
        ))}
      </div>

      {/* Filters: one row above the figures */}
      <div className="mb-8 flex flex-wrap items-end gap-2 border-y border-white/15 py-4">
        {presets.map(([label, r]) => {
          const on = r.from === range.from && r.to === range.to;
          return <button key={label} onClick={() => setRange(r)} className={`label rounded-full border px-3 py-1.5 text-[12px] ${on ? "border-pp bg-pp" : "border-white/25 hover:border-pp"}`}>{label}</button>;
        })}
        <label className="ml-auto grid gap-1 text-[12px] text-white/60">{t("pd.from")}
          <input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} className="border border-white/25 bg-transparent px-2 py-1 text-white [color-scheme:dark]" /></label>
        <label className="grid gap-1 text-[12px] text-white/60">{t("pd.to")}
          <input type="date" value={range.to} min={range.from} max={today()} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} className="border border-white/25 bg-transparent px-2 py-1 text-white [color-scheme:dark]" /></label>
        <button onClick={csv} className="label rounded-full border border-white/25 px-3 py-1.5 text-[12px] hover:border-pp">{t("pd.csv")}</button>
      </div>

      <div className="grid grid-cols-2 gap-px border border-white/15 bg-white/15 md:grid-cols-4">
        <Stat label={t("pd.orders")} value={data.totals.orders.toLocaleString()} />
        <Stat label={t("pd.units")} value={data.totals.units.toLocaleString()} />
        <Stat label={t("pd.sales")} value={thb(data.totals.sales)} />
        <Stat label={t("pd.royalty", { pct: data.royaltyPct })} value={thb(data.totals.royalty)} sub={t("pd.estimate")} accent />
      </div>

      {data.totals.units === 0 ? <p className="mt-10 text-white/60">{t("pd.noSales")}</p> : (
        <>
          <h2 className="label mb-4 mt-12 text-[15px]">{t("pd.daily")}</h2>
          <DailyBars days={data.byDay} lang={lang} unitsLabel={(n) => t("pd.unitsShort", { n })} />

          <div className="mt-12 grid gap-10 md:grid-cols-[1fr_280px]">
            <div>
              <h2 className="label mb-4 text-[15px]">{t("pd.byProduct")}</h2>
              <table className="w-full text-[14px]">
                <thead><tr className="micro text-left text-white/50"><th className="pb-2 font-bold">{t("pd.product")}</th><th className="pb-2 text-right font-bold">{t("pd.units")}</th><th className="pb-2 text-right font-bold">{t("pd.sales")}</th></tr></thead>
                <tbody>
                  {data.byProduct.map((p) => (
                    <tr key={p.productId} className="border-t border-white/10">
                      <td className="py-2.5"><div className="flex items-center gap-3">
                        {p.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image} alt="" className="h-11 w-11 object-cover" />}
                        <span className="label text-[13px]">{p.name}</span></div></td>
                      <td className="py-2.5 text-right tabular-nums">{p.units.toLocaleString()}</td>
                      <td className="py-2.5 text-right tabular-nums">{thb(p.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h2 className="label mb-4 text-[15px]">{t("pd.bySize")}</h2>
              <SizeBars sizes={data.bySize} />
            </div>
          </div>
        </>
      )}
      <Payouts data={data} lang={lang} />
      <p className="mt-12 border-t border-white/15 pt-4 text-[13px] text-white/50">{t("pd.note")}</p>
    </div>,
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="bg-black p-5">
      <p className="micro font-bold text-white/50">{label}</p>
      <p className={`label mt-2 whitespace-nowrap text-[20px] leading-none tabular-nums lg:text-[26px] ${accent ? "text-pp-glow" : ""}`}>{value}</p>
      {sub && <p className="micro mt-1 text-white/40">{sub}</p>}
    </div>
  );
}

/* Single series → one hue (brand purple), no legend. Thin bars, 2px gaps, rounded data-end, hover tooltip. */
function DailyBars({ days, lang, unitsLabel }: { days: PartnerSales["byDay"]; lang: string; unitsLabel: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.units));
  const fmt = useMemo(() => new Intl.DateTimeFormat(dateLocale(lang as "th" | "en"), { day: "numeric", month: "short" }), [lang]);
  const label = (d: string) => fmt.format(new Date(d + "T00:00:00"));
  const ticks = [0, Math.floor((days.length - 1) / 2), days.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  const h = hover !== null ? days[hover] : null;
  return (
    <div>
      <div className="relative">
        <div className="micro absolute -top-1 left-0 text-white/40">{max}</div>
        <div className="flex h-[180px] items-end gap-[2px] border-b border-white/25 pt-4" onMouseLeave={() => setHover(null)}>
          {days.map((d, i) => (
            <div key={d.date} onMouseEnter={() => setHover(i)} className="flex h-full flex-1 cursor-default items-end" aria-label={`${d.date}: ${d.units}`}>
              <div className={`w-full rounded-t-[4px] ${hover === i ? "bg-pp-glow" : "bg-pp"}`} style={{ height: d.units ? `${Math.max(2, (d.units / max) * 100)}%` : 0 }} />
            </div>
          ))}
        </div>
        {h && (
          <div className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap border border-white/20 bg-coal px-3 py-2 text-[12px]"
            style={{ left: `${((hover! + 0.5) / days.length) * 100}%` }}>
            <p className="text-white/60">{label(h.date)}</p>
            <p className="label">{unitsLabel(h.units)} · {thb(h.sales)}</p>
          </div>
        )}
      </div>
      <div className="relative mt-2 h-4 text-[11px] text-white/45">
        {ticks.map((i) => (
          <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full" style={{ left: `${((i + 0.5) / days.length) * 100}%` }}>{label(days[i].date)}</span>
        ))}
      </div>
    </div>
  );
}

function SizeBars({ sizes }: { sizes: PartnerSales["bySize"] }) {
  const max = Math.max(1, ...sizes.map((s) => s.units));
  return (
    <ul className="space-y-2">
      {sizes.map((s) => (
        <li key={s.size} className="grid grid-cols-[44px_1fr_40px] items-center gap-2 text-[13px]" title={`${s.size}: ${s.units}`}>
          <span className="label">{s.size}</span>
          <span className="h-3"><span className="block h-full rounded-r-[4px] bg-pp" style={{ width: `${(s.units / max) * 100}%` }} /></span>
          <span className="text-right tabular-nums text-white/70">{s.units}</span>
        </li>
      ))}
    </ul>
  );
}

/* Monthly royalty, paid / not yet paid, with proof of payment. All-time, independent of the date filter. */
function Payouts({ data, lang }: { data: PartnerSales; lang: string }) {
  const { t } = useI18n();
  const sum = data.payoutSummary;
  if (!sum) return null;
  const monthFmt = new Intl.DateTimeFormat(dateLocale(lang as "th" | "en"), { month: "long", year: "numeric" });
  const dateFmt = new Intl.DateTimeFormat(dateLocale(lang as "th" | "en"), { day: "numeric", month: "short", year: "numeric" });
  const m = (ym: string) => monthFmt.format(new Date(ym + "-01T00:00:00"));
  const d = (iso: string) => dateFmt.format(new Date(iso + "T00:00:00"));
  const pill = (st: string) => st === "paid" ? "border-emerald-400/60 text-emerald-300" : st === "unpaid" ? "border-amber-300/60 text-amber-200" : "border-white/25 text-white/60";
  return (
    <section className="mt-14">
      <h2 className="label mb-4 text-[15px]">{t("pd.payouts")}</h2>
      <div className="grid grid-cols-1 gap-px border border-white/15 bg-white/15 sm:grid-cols-3">
        <Stat label={t("pd.paidTotal")} value={thb(sum.paid)} />
        <Stat label={t("pd.unpaidTotal")} value={thb(sum.unpaid)} accent />
        <Stat label={t("pd.nextPayout")} value={d(sum.nextPayoutDate)} />
      </div>
      <p className="mt-3 text-[13px] text-white/55">{t("pd.payoutRule", { day: sum.payoutDay, min: sum.minPayout.toLocaleString() })}</p>
      <table className="mt-5 w-full text-[14px]">
        <thead><tr className="micro text-left text-white/50"><th className="pb-2 font-bold">{t("pd.month")}</th><th className="pb-2 text-right font-bold">{t("pd.units")}</th><th className="hidden pb-2 text-right font-bold sm:table-cell">{t("pd.sales")}</th><th className="pb-2 text-right font-bold">{t("pd.royaltyCol")}</th><th className="pb-2 pl-4 font-bold">{t("pd.status")}</th></tr></thead>
        <tbody>
          {data.statement.map((row) => (
            <tr key={row.month} className="border-t border-white/10">
              <td className="py-2.5">{m(row.month)}</td>
              <td className="py-2.5 text-right tabular-nums">{row.units.toLocaleString()}</td>
              <td className="hidden py-2.5 text-right tabular-nums sm:table-cell">{thb(row.sales)}</td>
              <td className="py-2.5 text-right font-bold tabular-nums">{thb(row.royalty)}</td>
              <td className="py-2.5 pl-4">
                <span className={`label inline-block rounded-full border px-2.5 py-0.5 text-[11px] ${pill(row.status)}`}>{t(row.status === "paid" ? "pd.stPaid" : row.status === "unpaid" ? "pd.stUnpaid" : "pd.stOpen")}</span>
                {row.status === "paid" && row.paidAt && <span className="ml-2 text-[12px] text-white/50">{t("pd.paidOn", { date: d(row.paidAt) })}</span>}
                {row.status === "paid" && row.payoutId && data.payouts.find((x) => x.id === row.payoutId)?.hasProof && (
                  <a href={`/api/me/partner/payouts/${row.payoutId}/proof`} target="_blank" rel="noopener" className="ml-2 text-[12px] text-pp-glow underline">{t("pd.viewProof")}</a>
                )}
              </td>
            </tr>
          ))}
          {!data.statement.length && <tr><td colSpan={5} className="py-6 text-white/50">{t("pd.noStatement")}</td></tr>}
        </tbody>
      </table>
    </section>
  );
}
