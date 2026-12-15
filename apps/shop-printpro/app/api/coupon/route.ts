import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { fail } from "../_respond";

// Cart → discount code preview (the checkout checks it again).
export async function POST(req: NextRequest) {
  try {
    const b = (await req.json()) as { code: string; items: { productId: number; size?: string; qty: number }[]; email?: string };
    return NextResponse.json(await client().checkCoupon({ code: String(b.code ?? "").slice(0, 60), items: b.items, email: b.email }));
  } catch (e) {
    return fail(e);
  }
}
