import type { Metadata } from "next";
import "./globals.css";
import Shell from "@/components/Shell";
import { getCollections, getProducts, getSite } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "PrintPro Shop — Rock Alarm 2027 Merch",
  icons: { icon: "/images/printpro-logo.png?v=3" },
  description: "Rock Alarm 2027 official tees and merch production — PrintPro by Chaiyaboon Brothers Group",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, products, collections] = await Promise.all([getSite(), getProducts(), getCollections()]);
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Shell site={site} products={products} collections={collections}>{children}</Shell>
      </body>
    </html>
  );
}
