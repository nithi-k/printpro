import type { Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";
import PartnerDashboard from "@/components/PartnerDashboard";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }) {
  const t = getT((await params).lang);
  return { title: t("pd.metaTitle"), robots: { index: false, follow: false } };
}

export default function PartnerPage() {
  return <PartnerDashboard />;
}
