import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authEnabled, authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!authEnabled) return NextResponse.json({ enabled: false, user: null });
  const s = await getServerSession(authOptions);
  return NextResponse.json({ enabled: true, user: s?.user ? { name: s.user.name ?? "", email: s.user.email ?? "" } : null });
}
