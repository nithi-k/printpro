"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { thb } from "@/lib/format";
import { useStore } from "@/lib/store";
import { pushRecent } from "@/lib/recent";
import { useI18n } from "./I18n";

/* Quick view: bottom sheet on mobile, centred panel on desktop. Pick a size and add to cart without leaving the list. */
export default function QuickView() {
  const { quick: p, set, add } = useStore();
  const { t, href } = useI18n();
  const [size, setSize] = useState("");
  const [nudge, setNudge] = useState(0);
  useEffect(() => {
    if (!p) return;
    setSize(p.sizes.length === 1 && !p.soldOut?.includes(p.sizes[0]) ? p.sizes[0] : "");
    pushRecent(p);
  }, [p]);
  const close = () => set({ quick: null });
  const needsSize = !!p && p.sizes.length > 0;
  const tryAdd = () => {
    if (!p) return;
    if (needsSize && !size) return setNudge((n) => n + 1);
    set({ quick: null });
    add(p, size || "-", 1);
  };
  return (
    <AnimatePresence>
      {p && (
        <>
          <motion.div className="fixed inset-0 z-[66] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <div className="pointer-events-none fixed inset-0 z-[67] flex items-end justify-center md:items-center md:p-6">
          <motion.div role="dialog" aria-modal="true" aria-label={p.name}
            className="pointer-events-auto relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border-t border-white/10 bg-coal pb-[max(1rem,env(safe-area-inset-bottom))] md:w-[760px] md:rounded-none md:border md:pb-0"
            initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "100%", opacity: 0 }} transition={{ type: "tween", duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="sticky top-0 z-10 flex justify-center bg-coal pt-2 md:hidden"><span className="h-1 w-10 rounded-full bg-white/25" /></div>
            <button onClick={close} aria-label={t("nav.close")} className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black hover:border-pp">✕</button>
            <div className="grid md:grid-cols-2">
              <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
                {(p.images.length ? p.images : [p.image]).map((src) => (
                  <img key={src} src={src} alt={p.name} className={`aspect-square shrink-0 snap-center object-cover md:w-full ${p.images.length > 1 ? "w-[82%]" : "w-full"}`} />
                ))}
              </div>
              <div className="p-5 md:p-7">
                <p className="label pr-10 text-[20px] leading-tight">{p.name}</p>
                {p.bandName && <p className="micro mt-1 font-bold text-pp-glow">{p.bandName.toUpperCase()}</p>}
                <p className="label mt-3 text-[24px]">{p.compareAt && <s className="mr-2 text-[14px] font-normal opacity-50">{thb(p.compareAt)}</s>}{thb(p.price)}</p>
                {needsSize && (
                  <>
                    <p className="mt-4 text-[12px] text-white/60">{t("p.size")} <span className="text-white">{size || t("p.selectSize")}</span>{p.fit && <span className="ml-2 text-white/50">· {p.fit}</span>}</p>
                    <motion.div key={nudge} animate={nudge ? { x: [0, -6, 6, -3, 3, 0] } : {}} className="mt-2 flex flex-wrap gap-2">
                      {p.sizes.map((o) => {
                        const out = p.soldOut?.includes(o);
                        return (
                          <button key={o} disabled={out} onClick={() => setSize(o)}
                            className={`grid h-11 min-w-11 place-items-center border px-2 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:border-white/20 disabled:text-white/30 disabled:line-through ${size === o ? "border-pp bg-pp text-white" : "border-white/50 hover:border-white"}`}>{o}</button>
                        );
                      })}
                    </motion.div>
                  </>
                )}
                <button onClick={tryAdd} className="label mt-5 h-12 w-full rounded-full bg-pp text-[13px] transition hover:brightness-110">
                  {needsSize && !size ? t("p.chooseSize") : t("p.addToCart")}
                </button>
                <Link href={href(`/products/${p.slug}/`)} onClick={close} className="micro mt-3 block text-center font-bold text-white/70 underline hover:text-pp-glow">{t("qv.details")}</Link>
              </div>
            </div>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
