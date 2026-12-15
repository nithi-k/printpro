import { NextResponse, type NextRequest } from "next/server";
import { customerToken } from "@/lib/customer";
import { STORE_ID } from "@/lib/commerce";

// Proof of a royalty payment (image/PDF), only for the partner it belongs to.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = await customerToken(req);
  if (!token) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { id } = await params;
  const api = (process.env.COMMERCE_API_URL || "").replace(/\/$/, "");
  const r = await fetch(`${api}/v1/stores/${encodeURIComponent(STORE_ID)}/me/partner/payouts/${encodeURIComponent(id)}/proof`, {
    headers: { authorization: `Bearer ${token}` }, cache: "no-store",
  });
  if (!r.ok) return NextResponse.json({ error: "not_found" }, { status: r.status });
  return new NextResponse(r.body, {
    headers: { "content-type": r.headers.get("content-type") ?? "application/octet-stream", "content-disposition": r.headers.get("content-disposition") ?? "inline", "cache-control": "private, no-store" },
  });
}
