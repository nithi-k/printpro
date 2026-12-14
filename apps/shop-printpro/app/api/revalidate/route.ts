import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

// Called by WordPress (PrintPro Headless plugin) after any edit, so the shop updates right away.
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  // Clear the Commerce API's short cache first, then this shop's pages.
  const api = (process.env.COMMERCE_API_URL || "").replace(/\/$/, "");
  if (api) {
    await fetch(`${api}/v1/stores/${process.env.COMMERCE_STORE_ID || "printpro"}/revalidate`, {
      method: "POST", headers: { "x-revalidate-secret": secret }, cache: "no-store", signal: AbortSignal.timeout(5000),
    }).catch(() => undefined);
  }
  revalidateTag("wp");
  revalidatePath("/", "layout");
  revalidatePath("/[lang]", "layout");
  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
