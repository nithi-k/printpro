/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Info pages: /th/pages/<slug>/ and /en/pages/<slug>/ — listed in the left menu in this order.
 *  The text of each page is a plain HTML file, one per language:
 *    content/pages/th/<slug>.html   (Thai)
 *    content/pages/en/<slug>.html   (English)
 *  Headings <h2>, paragraphs <p>, lists <ul><li>, tables <table>. Links inside a page can be
 *  written without the language ("/pages/refund-policy/") — the site adds it.
 *  New page: add a line below + both HTML files.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { L } from "@/lib/i18n";

export const pageList: { slug: string; title: L }[] = [
  { slug: "pre-order-faq", title: { th: "คำถามพรีออเดอร์", en: "Pre-order FAQ" } },
  { slug: "faq", title: { th: "คำถามที่พบบ่อย", en: "FAQ" } },
  { slug: "contact", title: { th: "ติดต่อเรา", en: "Contact" } },
  { slug: "shipping-policy", title: { th: "นโยบายการจัดส่ง", en: "Shipping Policy" } },
  { slug: "refund-policy", title: { th: "นโยบายการคืนเงิน", en: "Refund Policy" } },
  { slug: "terms-conditions", title: { th: "ข้อกำหนดและเงื่อนไข", en: "Terms & Conditions" } },
  { slug: "privacy-policy", title: { th: "นโยบายความเป็นส่วนตัว", en: "Privacy Policy" } },
];
