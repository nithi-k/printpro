import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { fail } from "../../../_respond";

// Test mode only (the Commerce API refuses real orders).
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    return NextResponse.json(await client().mockPay((await params).id, req.nextUrl.searchParams.get("key") ?? ""));
  } catch (e) {
    return fail(e);
  }
}
