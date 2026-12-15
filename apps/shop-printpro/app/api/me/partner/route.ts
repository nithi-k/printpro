import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { customerToken } from "@/lib/customer";
import type { PartnerApplication } from "@/lib/types";
import { fail } from "../../_respond";

const login = () => NextResponse.json({ error: "login_required", message: "Please log in" }, { status: 401 });

export async function GET(req: NextRequest) {
  const token = await customerToken(req);
  if (!token) return login();
  try { return NextResponse.json(await client(token).myPartner()); } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  const token = await customerToken(req);
  if (!token) return login();
  try {
    const b = (await req.json()) as PartnerApplication;
    return NextResponse.json(await client(token).applyPartner({ artistName: b.artistName, phone: b.phone, links: b.links, message: b.message, requestedPct: Number(b.requestedPct) }), { status: 201 });
  } catch (e) { return fail(e); }
}
