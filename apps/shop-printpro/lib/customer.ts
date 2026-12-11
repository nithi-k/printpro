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
