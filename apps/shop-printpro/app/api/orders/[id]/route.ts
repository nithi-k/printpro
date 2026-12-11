import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { fail } from "../../_respond";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    return NextResponse.json(await client().order((await params).id, req.nextUrl.searchParams.get("key") ?? ""));
  } catch (e) {
    return fail(e);
  }
}
