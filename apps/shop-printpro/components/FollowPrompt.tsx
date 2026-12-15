"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCustomer } from "@/lib/useCustomer";
import { useI18n } from "@/components/I18n";
import { useStore } from "@/lib/store";

/**
 * After a customer's first sign-in (per browser), invite them to follow PrintPro.
 * Platforms don't let websites require or verify a follow, so this is an invitation — always skippable.
 */
export default function FollowPrompt({ instagram, tiktok }: { instagram?: string; tiktok?: string }) {
  const c = useCustomer();
  const { t } = useI18n();
  const subscribeOpen = useStore((s) => s.subscribeOpen);
  const [open, setOpen] = useState(false);
  const key = c?.user ? `pp-follow:${c.user.email}` : "";

  useEffect(() => {
    if (!key || (!instagram && !tiktok)) return;
    try { if (!localStorage.getItem(key)) { const id = setTimeout(() => setOpen(true), 800); return () => clearTimeout(id); } } catch {}
  }, [key, instagram, tiktok]);

  const close = () => { setOpen(false); try { localStorage.setItem(key, String(Date.now())); } catch {} };
  const links = [
    instagram && { name: "Instagram", handle: handle(instagram), url: instagram, icon: IG },
    tiktok && { name: "TikTok", handle: handle(tiktok), url: tiktok, icon: TT },
  ].filter(Boolean) as { name: string; handle: string; url: string; icon: string }[];

  return (
    <AnimatePresence>
      {open && !subscribeOpen && (
        <motion.div className="fixed inset-0 z-[85] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="follow-title" initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] border border-white/10 bg-coal p-8">
            <button onClick={close} aria-label={t("sub.close")} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/30 bg-black hover:border-pp">✕</button>
            <p className="micro font-bold text-pp-glow">{t("follow.eyebrow", { name: c?.user?.name ?? "" })}</p>
            <h2 id="follow-title" className="label mt-2 text-[28px] leading-[1.05]">{t("follow.title")}</h2>
            <p className="mt-3 text-[14px] text-white/70">{t("follow.text")}</p>
            <div className="mt-6 grid gap-2">
              {links.map((l) => (
                <a key={l.name} href={l.url} target="_blank" rel="noopener" onClick={close}
                  className="label flex items-center justify-between rounded-full border border-white/25 px-5 py-3 text-[13px] hover:border-pp hover:bg-pp">
                  <span className="flex items-center gap-3"><svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d={l.icon} /></svg>{t("follow.on", { name: l.name })}</span>
                  <span className="text-white/60">@{l.handle}</span>
                </a>
              ))}
            </div>
            <button onClick={close} className="micro mt-5 w-full text-center font-bold text-white/50 hover:text-white">{t("follow.later")}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const handle = (url: string) => url.replace(/\/+$/, "").split("/").pop()!.replace(/^@/, "");
const IG = "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z";
const TT = "M15 3c.4 2.4 1.9 4 4.5 4.2v3.4c-1.7 0-3.2-.5-4.5-1.4V16a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v3.5a2.2 2.2 0 1 0 1.6 2.1V3H15Z";
