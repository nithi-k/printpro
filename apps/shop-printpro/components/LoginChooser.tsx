"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCustomer } from "@/lib/useCustomer";
import { useI18n } from "@/components/I18n";
import { keycloakSignIn, remember, remembered, useLogin, type Remembered } from "@/lib/login";

const mask = (email: string) => email.replace(/^(.)[^@]*(@.*)$/, "$1•••$2");

/** "Continue as …" / another account / create account. Also remembers the signed-in account in this browser. */
export default function LoginChooser() {
  const c = useCustomer();
  const { t } = useI18n();
  const { open, callbackUrl, lang, close } = useLogin();
  const [acc, setAcc] = useState<Remembered | null>(null);

  useEffect(() => { if (c?.user?.email) remember({ name: c.user.name || c.user.email, email: c.user.email }); }, [c?.user]);
  useEffect(() => { if (open) setAcc(remembered()); }, [open]);

  const go = (mode: "continue" | "other" | "create") => { close(); keycloakSignIn(lang, callbackUrl, mode, acc?.email); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="login-title" initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[420px] border border-white/10 bg-coal p-7">
            <button onClick={close} aria-label={t("sub.close")} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/30 bg-black hover:border-pp">✕</button>
            <h2 id="login-title" className="label text-[26px] leading-none">{t("login.title")}</h2>
            <div className="mt-6 grid gap-2">
              {acc && (
                <button onClick={() => go("continue")} className="flex items-center gap-3 rounded-full bg-pp px-4 py-3 text-left hover:brightness-110">
                  <span className="label grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/30 text-[15px]">{acc.name.trim().charAt(0).toUpperCase()}</span>
                  <span className="min-w-0">
                    <span className="label block truncate text-[13px]">{t("login.continueAs", { name: acc.name })}</span>
                    <span className="block truncate text-[12px] text-white/75">{mask(acc.email)}</span>
                  </span>
                </button>
              )}
              <button onClick={() => go("other")} className="label rounded-full border border-white/30 px-5 py-3 text-[13px] hover:border-pp">{t("login.other")}</button>
              <button onClick={() => go("create")} className="label rounded-full border border-white/30 px-5 py-3 text-[13px] hover:border-pp">{t("login.create")}</button>
            </div>
            {acc && (
              <button onClick={() => { remember(null); setAcc(null); }} className="micro mt-5 w-full text-center font-bold text-white/45 hover:text-white">
                {t("login.forget", { email: mask(acc.email) })}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
