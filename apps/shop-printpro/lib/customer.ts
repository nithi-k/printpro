import "server-only";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { authEnabled } from "./auth";

/** Keycloak access token of the logged-in customer (server only), or undefined for guests. */
export async function customerToken(req: NextRequest): Promise<string | undefined> {
  if (!authEnabled) return undefined;
  const t = (await getToken({ req, secret: process.env.NEXTAUTH_SECRET })) as { accessToken?: string } | null;
  return t?.accessToken;
}

/**
 * Where to send the browser to also end the Keycloak (SSO) session, so the next "log in" asks again
 * and another account can be used. `to` is a path on this shop.
 */
export async function keycloakLogoutUrl(req: NextRequest, to: string): Promise<string | null> {
  const issuer = process.env.KEYCLOAK_ISSUER;
  if (!authEnabled || !issuer) return null;
  const t = (await getToken({ req, secret: process.env.NEXTAUTH_SECRET })) as { idToken?: string } | null;
  const base = process.env.NEXTAUTH_URL || req.nextUrl.origin;
  const u = new URL(`${issuer}/protocol/openid-connect/logout`);
  u.searchParams.set("client_id", process.env.KEYCLOAK_SHOP_CLIENT_ID ?? "");
  u.searchParams.set("post_logout_redirect_uri", new URL(to.startsWith("/") && !to.startsWith("//") ? to : "/", base).toString());
  if (t?.idToken) u.searchParams.set("id_token_hint", t.idToken);
  return u.toString();
}
