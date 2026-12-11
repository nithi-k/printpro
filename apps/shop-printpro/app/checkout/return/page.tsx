import { redirect } from "next/navigation";

// Omise sends the customer back here after card 3-D Secure → show the order page.
export default async function Return({ searchParams }: { searchParams: Promise<{ order?: string; key?: string }> }) {
  const { order, key } = await searchParams;
  redirect(order && key ? `/orders/${encodeURIComponent(order)}/?key=${encodeURIComponent(key)}` : "/");
}
