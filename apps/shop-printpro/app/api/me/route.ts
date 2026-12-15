import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authEnabled, authOptions } from "@/lib/auth";
import { customerToken } from "@/lib/customer";

export const dynamic = "force-dynamic";

// Signed in = a shop session AND a live Keycloak session. If Keycloak has ended the session
// (idle timeout, logged out elsewhere), the shop treats the customer as signed out instead of
// showing their name with nothing working behind it.
export async function GET(req: NextRequest) {
  if (!authEnabled) return NextResponse.json({ enabled: false, user: null });
  const s = await getServerSession(authOptions);
  const live = s?.user ? Boolean(await customerToken(req)) : false;
  return NextResponse.json({ enabled: true, user: s?.user && live ? { name: s.user.name ?? "", email: s.user.email ?? "" } : null });
}
