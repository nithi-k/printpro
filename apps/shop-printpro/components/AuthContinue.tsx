"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useI18n } from "@/components/I18n";

/**
 * NextAuth error page. The common case is a customer who verified their email from the link in the
 * mail: Keycloak then returns without the OAuth "state". They are already signed in at Keycloak, so
 * starting sign-in again finishes silently. One automatic retry per minute, then a manual button.
 */
const KEY = "pp-auth-retry";
export default function AuthContinue() {
  const { t, href, lang } = useI18n();
  const [failed, setFailed] = useState(false);
  const retry = () => {
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch {}
    signIn("keycloak", { callbackUrl: href("/account/") }, { ui_locales: lang });
  };
  useEffect(() => {
    let last = 0;
    try { last = Number(sessionStorage.getItem(KEY) || 0); } catch {}
    if (Date.now() - last > 60_000) retry(); else setFailed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="mx-auto max-w-[560px] py-24 text-center">
      {!failed ? <p className="label text-[20px] opacity-70">{t("auth.continuing")}</p> : (
        <>
          <p className="label text-[24px]">{t("auth.failed")}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={retry} className="label rounded-full bg-pp px-6 py-3 text-[13px] hover:brightness-110">{t("auth.retry")}</button>
            <Link href={href("/")} className="label rounded-full border border-white/30 px-6 py-3 text-[13px] hover:border-pp">{t("auth.home")}</Link>
          </div>
        </>
      )}
    </section>
  );
}
