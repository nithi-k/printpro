import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/lib/commerce";
import { customerToken } from "@/lib/customer";
import { fail } from "../../_respond";

export async function GET(req: NextRequest) {
  const token = await customerToken(req);
  if (!token) return NextResponse.json({ error: "login_required", message: "Please log in" }, { status: 401 });
  try {
    return NextResponse.json(await client(token).myOrders());
  } catch (e) {
    return fail(e);
  }
}
