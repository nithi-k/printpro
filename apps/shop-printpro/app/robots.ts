import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXTAUTH_URL || "https://printpromerch.com").replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/th/checkout/", "/en/checkout/", "/th/orders/", "/en/orders/", "/th/account/", "/en/account/", "/th/partner/", "/en/partner/"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
