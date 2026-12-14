import { getStoreConfig } from "@/lib/commerce";
import type { Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";
import OrderStatus from "./OrderStatus";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }) {
  return { title: `${getT((await params).lang)("o.title")} — PrintPro`, robots: { index: false } };
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const config = await getStoreConfig();
  return <OrderStatus id={(await params).id} testMode={Boolean(config?.payments.testMode)} company={config?.company.legalName || config?.company.name || "PrintPro"} />;
}
