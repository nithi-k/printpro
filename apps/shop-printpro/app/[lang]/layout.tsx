import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import Shell from "@/components/Shell";
import { I18nProvider } from "@/components/I18n";
import { getCollections, getProducts, getSite } from "@/lib/commerce";
import { alternates, isLocale, locales, type Locale } from "@/lib/i18n";
import { getT } from "@/content/i18n";

// Only th/en exist (the layout 404s anything else). dynamicParams stays on so collections and
// products added in WordPress after a deploy open right away instead of 404 until the next build.
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const t = getT(lang);
  return {
    metadataBase: new URL(process.env.NEXTAUTH_URL || "https://printpromerch.com"),
    title: t("meta.title"),
    description: t("meta.description"),
    icons: { icon: "/images/printpro-logo.png?v=3" },
    alternates: alternates(lang, "/"),
    openGraph: { locale: lang === "th" ? "th_TH" : "en_US", siteName: "PrintPro" },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [site, products, collections] = await Promise.all([getSite(lang), getProducts(), getCollections()]);
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <I18nProvider lang={lang}>
          <Shell site={site} products={products} collections={collections}>{children}</Shell>
        </I18nProvider>
      </body>
    </html>
  );
}
