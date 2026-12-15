import type { Locale } from "@/lib/i18n";
import AuthContinue from "@/components/AuthContinue";

export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  await params;
  return <AuthContinue />;
}
