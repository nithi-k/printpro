import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { customerToken } from "@/lib/customer";
import { fail } from "../../../_respond";

export async function GET(req: NextRequest) {
  const token = await customerToken(req);
  if (!token) return NextResponse.json({ error: "login_required", message: "Please log in" }, { status: 401 });
  const q = req.nextUrl.searchParams;
  try { return NextResponse.json(await client(token).partnerSales(q.get("from") ?? undefined, q.get("to") ?? undefined)); } catch (e) { return fail(e); }
}
