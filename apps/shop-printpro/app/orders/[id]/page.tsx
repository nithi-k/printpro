import { getStoreConfig } from "@/lib/commerce";
import OrderStatus from "./OrderStatus";

export const metadata = { title: "Order — PrintPro", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const config = await getStoreConfig();
  return <OrderStatus id={(await params).id} testMode={Boolean(config?.payments.testMode)} company={config?.company.legalName || config?.company.name || "PrintPro"} />;
}
