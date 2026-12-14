import { NextResponse } from "next/server";
import { CommerceError } from "@cbg/commerce-sdk";

/** Turn Commerce API errors into JSON the browser can show. */
export function fail(e: unknown) {
  if (e instanceof CommerceError) return NextResponse.json({ error: e.code, message: e.message }, { status: e.status });
  console.error("[shop api]", e);
  return NextResponse.json({ error: "unavailable", message: "Checkout is unavailable right now. Please try again." }, { status: 503 });
}
