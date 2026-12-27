"use client";
import { create } from "zustand";
import { signIn } from "next-auth/react";

/**
 * One entry point for "log in" across the shop. If this browser remembers a previous account,
 * a chooser opens first: continue as that account, use another account, or create one.
 */
export type Remembered = { name: string; email: string };
const KEY = "pp-last-account";

export function remembered(): Remembered | null {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
export function remember(a: Remembered | null) {
  try { a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY); } catch {}
}

type Mode = "continue" | "other" | "create";
export function keycloakSignIn(lang: string, callbackUrl?: string, mode: Mode = "continue", email?: string) {
  // DEV (MOCK_AUTH): NextAuth's own sign-in page asks which test user to be
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === "1") {
    location.href = `/api/auth/signin/?callbackUrl=${encodeURIComponent(callbackUrl || location.href)}`;
    return Promise.resolve(undefined);
  }
  const params: Record<string, string> = { ui_locales: lang };
  if (mode === "continue" && email) params.login_hint = email;
  if (mode === "other") params.prompt = "login";   // always show the sign-in form, even with an active session
  if (mode === "create") params.prompt = "create"; // Keycloak's registration form
  return signIn("keycloak", callbackUrl ? { callbackUrl } : undefined, params);
}

type State = { open: boolean; callbackUrl?: string; lang: string; close: () => void; login: (lang: string, callbackUrl?: string) => void };
export const useLogin = create<State>()((set) => ({
  open: false,
  lang: "th",
  close: () => set({ open: false }),
  login: (lang, callbackUrl) => {
    if (remembered()) set({ open: true, callbackUrl, lang });
    else keycloakSignIn(lang, callbackUrl);
  },
}));
