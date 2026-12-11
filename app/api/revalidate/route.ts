import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

// Called by WordPress (PrintPro Headless plugin) after any edit, so the shop updates right away.
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidateTag("wp");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
