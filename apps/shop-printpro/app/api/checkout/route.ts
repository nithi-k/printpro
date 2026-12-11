import { NextResponse, type NextRequest } from "next/server";
import type { CheckoutRequest } from "@cbg/commerce-sdk";
import { client } from "@/lib/commerce";
import { customerToken } from "@/lib/customer";
import { fail } from "../_respond";

// Browser → this shop → Commerce API (no CORS, and the customer's token never reaches the browser).
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutRequest;
    const returnUrl = `${req.nextUrl.origin}/checkout/return/`;
    const order = await client(await customerToken(req)).checkout({ ...body, returnUrl });
    return NextResponse.json(order, { status: 201 });
  } catch (e) {
    return fail(e);
  }
}
