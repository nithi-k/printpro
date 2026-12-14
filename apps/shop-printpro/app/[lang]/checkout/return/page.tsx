import { redirect } from "next/navigation";
import type { Locale } from "@/lib/i18n";

// Omise sends the customer back here after card 3-D Secure → show the order page.
export default async function Return({ params, searchParams }: { params: Promise<{ lang: Locale }>; searchParams: Promise<{ order?: string; key?: string }> }) {
  const [{ lang }, { order, key }] = await Promise.all([params, searchParams]);
  redirect(order && key ? `/${lang}/orders/${encodeURIComponent(order)}/?key=${encodeURIComponent(key)}` : `/${lang}/`);
}
