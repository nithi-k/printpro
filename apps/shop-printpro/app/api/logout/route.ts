import { NextResponse, type NextRequest } from "next/server";
import { keycloakLogoutUrl } from "@/lib/customer";

// Returns the Keycloak end-session URL for the current customer (call before clearing the shop session).
export async function GET(req: NextRequest) {
  const to = req.nextUrl.searchParams.get("to") ?? "/";
  return NextResponse.json({ url: await keycloakLogoutUrl(req, to) }, { headers: { "cache-control": "no-store" } });
}
