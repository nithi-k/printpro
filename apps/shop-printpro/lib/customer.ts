import "server-only";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { authEnabled, mockAuth, mockToken, refresh, type Tok } from "./auth";

/**
 * Keycloak access token of the logged-in customer (server only), or undefined for guests.
 * Access tokens are short-lived (minutes); getToken() only decodes the cookie and never runs the
 * NextAuth refresh, so an expired token is refreshed here with the refresh token.
 */
export async function customerToken(req: NextRequest): Promise<string | undefined> {
  if (!authEnabled) return undefined;
  const t = (await getToken({ req, secret: process.env.NEXTAUTH_SECRET })) as (Tok & { sub?: string; name?: string; email?: string }) | null;
  if (mockAuth) return t?.sub ? mockToken(t) : undefined;
  if (!t?.accessToken) return undefined;
  if (t.expiresAt && Date.now() / 1000 > t.expiresAt - 30 && t.refreshToken) {
    const r = await refresh(t);
    return r.accessToken; // undefined when the Keycloak session has ended → "please log in"
  }
  return t.accessToken;
}

/**
 * Where to send the browser to also end the Keycloak (SSO) session, so the next "log in" asks again
 * and another account can be used. `to` is a path on this shop.
 */
export async function keycloakLogoutUrl(req: NextRequest, to: string): Promise<string | null> {
  const issuer = process.env.KEYCLOAK_ISSUER;
  if (!authEnabled || mockAuth || !issuer) return null;
  const t = (await getToken({ req, secret: process.env.NEXTAUTH_SECRET })) as { idToken?: string } | null;
  const base = process.env.NEXTAUTH_URL || req.nextUrl.origin;
  const u = new URL(`${issuer}/protocol/openid-connect/logout`);
  u.searchParams.set("client_id", process.env.KEYCLOAK_SHOP_CLIENT_ID ?? "");
  u.searchParams.set("post_logout_redirect_uri", new URL(to.startsWith("/") && !to.startsWith("//") ? to : "/", base).toString());
  if (t?.idToken) u.searchParams.set("id_token_hint", t.idToken);
  return u.toString();
}
