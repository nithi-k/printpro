import { getStoreConfig } from "@/lib/commerce";
import type { Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";
import CheckoutForm from "./CheckoutForm";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }) {
  return { title: `${getT((await params).lang)("co.title")} — PrintPro`, robots: { index: false } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const t = getT((await params).lang);
  const config = await getStoreConfig();
  return (
    <section className="mx-auto max-w-[1100px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">{t("co.eyebrow")}</p>
      <h1 className="label mb-8 text-[36px] leading-none md:text-[56px]">{t("co.title")}</h1>
      {config ? <CheckoutForm config={config} /> : <p className="opacity-70">{t("co.unavailable")}</p>}
    </section>
  );
}
