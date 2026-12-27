import type { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
import CredentialsProvider from "next-auth/providers/credentials";
import crypto from "node:crypto";

/**
 * Customer login with Keycloak (one account across every CBG store).
 * Off unless KEYCLOAK_ISSUER + KEYCLOAK_SHOP_CLIENT_ID + NEXTAUTH_SECRET are set — guests can always check out.
 * The Keycloak access token stays in the encrypted session cookie and is only used server-side.
 */
const issuer = process.env.KEYCLOAK_ISSUER;
const clientId = process.env.KEYCLOAK_SHOP_CLIENT_ID;
const keycloak = Boolean(issuer && clientId && process.env.NEXTAUTH_SECRET);

/* DEV only (MOCK_AUTH=1): sign in as a fixed test user, no Keycloak. Never set on the live server. */
const mockSecret = process.env.MOCK_AUTH === "1" ? process.env.MOCK_AUTH_SECRET ?? "" : "";
export const mockAuth = Boolean(mockSecret && process.env.NEXTAUTH_SECRET) && process.env.PLATFORM_ENV !== "production";
export const MOCK_USERS: Record<string, { sub: string; name: string; email: string }> = {
  customer: { sub: "mock-customer", name: "Mock Customer", email: "customer@dev.printpro" },
  partner: { sub: "mock-partner", name: "Mock Partner", email: "partner@dev.printpro" },
  customer2: { sub: "mock-customer-2", name: "Mock Customer 2", email: "customer2@dev.printpro" },
};
/** Short-lived HS256 token the Commerce API accepts for a mock user (it holds the same secret). */
export function mockToken(u: { sub?: string | null; name?: string | null; email?: string | null }) {
  const b = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${b({ alg: "HS256", typ: "JWT" })}.${b({ iss: "mock", sub: u.sub, name: u.name, email: u.email, roles: [], exp: Math.floor(Date.now() / 1000) + 3600 })}`;
  return `${body}.${crypto.createHmac("sha256", mockSecret).update(body).digest("base64url")}`;
}

export const authEnabled = keycloak || mockAuth;

export type Tok = { accessToken?: string; refreshToken?: string; expiresAt?: number; idToken?: string; error?: string };

export async function refresh(t: Tok): Promise<Tok> {
  try {
    const res = await fetch(`${issuer}/protocol/openid-connect/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token", refresh_token: t.refreshToken ?? "",
        client_id: clientId!, client_secret: process.env.KEYCLOAK_SHOP_CLIENT_SECRET ?? "",
      }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error);
    return { accessToken: d.access_token, refreshToken: d.refresh_token ?? t.refreshToken, expiresAt: Math.floor(Date.now() / 1000) + d.expires_in };
  } catch {
    return { ...t, accessToken: undefined, error: "RefreshFailed" };
  }
}

export const authOptions: NextAuthOptions = {
  providers: mockAuth
    ? [CredentialsProvider({
        id: "mock", name: "Mock user (DEV)",
        credentials: { user: { label: `User: ${Object.keys(MOCK_USERS).join(" / ")}`, type: "text", placeholder: "customer" } },
        async authorize(c) {
          const u = MOCK_USERS[(c?.user ?? "").trim().toLowerCase()];
          return u ? { id: u.sub, name: u.name, email: u.email } : null;
        },
      })]
    : keycloak
    ? [KeycloakProvider({ clientId: clientId!, clientSecret: process.env.KEYCLOAK_SHOP_CLIENT_SECRET ?? "", issuer })]
    : [],
  session: { strategy: "jwt" },
  // Sign-in problems (e.g. coming back from an email-verification link, which drops the OAuth "state")
  // land on a page that quietly restarts sign-in instead of NextAuth's default error screen.
  pages: { error: "/auth/continue/" },
  callbacks: {
    async jwt({ token, account }) {
      const t = token as typeof token & Tok;
      if (account) return { ...t, accessToken: account.access_token, refreshToken: account.refresh_token, expiresAt: account.expires_at, idToken: account.id_token };
      if (t.expiresAt && Date.now() / 1000 > t.expiresAt - 30 && t.refreshToken) return { ...t, ...(await refresh(t)) };
      return t;
    },
    // Only name/email reach the browser — never the tokens.
    async session({ session }) {
      return session;
    },
  },
};
