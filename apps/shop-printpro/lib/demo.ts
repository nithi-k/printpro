// Demo data — used when the Commerce API is not set or can't be reached,
// so the shop still runs without the back office. Real data lives in WooCommerce.
import type { Collection, Page, Product, Site } from "./types";

const S = ["S", "M", "L", "XL", "2XL", "3XL"];
const img = (f: string) => `/images/products/${f}.jpg`;
const C = "rock-alarm-2027";
const BANDS: Record<string, string> = {
  "rock-alarm": "Rock Alarm", saosin: "Saosin", "suicide-silence": "Suicide Silence",
  "the-devil-wears-prada": "The Devil Wears Prada", underoath: "Underoath",
};

const row = (slug: string, name: string, band: string, fit: string, price: number, file: string, badge: string | undefined, details: string): Product => ({
  id: 0, slug, name, price, image: img(file), images: [img(file)], badge, sizes: S, fit, band, bandName: BANDS[band],
  details: `<p>${details}</p>`, collection: C, inStock: true,
});

export const demoProducts: Product[] = [
  row("rock-alarm-black-tee-v1", "Rock Alarm Black Tee V1", "rock-alarm", "Regular", 690, "ra-black-tee-v1", "New", "เสื้อยืดสีดำทรงปกติ ลายหน้าเต็มตัว ด้านหลังเป็นไลน์อัพศิลปินทั้งหมดของงาน"),
  row("rock-alarm-fade-tee-v2", "Rock Alarm Fade Tee V2", "rock-alarm", "Oversize", 890, "ra-fade-tee-v2", "Best Seller", "เสื้อฟอกสีวินเทจทรง Oversize ลายหน้าเต็มตัว ด้านหลังไลน์อัพศิลปิน"),
  row("rock-alarm-fade-tee-v4", "Rock Alarm Fade Tee V4", "rock-alarm", "Oversize", 890, "ra-fade-tee-v4", "New", "เสื้อฟอกสีทรง Oversize ลายนกพิราบขาว-ดำ หัวใจและเฟือง ด้านหลังไลน์อัพศิลปิน"),
  row("saosin-black-tee-v5", "Saosin Black Tee V5", "saosin", "Regular", 1090, "saosin-black-tee-v5", undefined, "เสื้อวง Saosin สีดำ ลายเส้นดอกกุหลาบ หน้าอกและเต็มหลัง"),
  row("saosin-fade-tee-v6", "Saosin Fade Tee V6", "saosin", "Oversize", 1290, "saosin-fade-tee-v6", "Limited", "เสื้อวง Saosin ฟอกสีทรง Oversize ลายคาวบอยขี่กระทิง"),
  row("suicide-silence-tee-v7", "Suicide Silence Tee V7", "suicide-silence", "Regular", 1090, "suicide-silence-tee-v7", undefined, "เสื้อวง Suicide Silence ลายสีเขียว ด้านหลัง “Where is your God?”"),
  row("suicide-silence-tee-v8", "Suicide Silence Tee V8", "suicide-silence", "Regular", 1090, "suicide-silence-tee-v8", undefined, "เสื้อวง Suicide Silence ลาย Asia Tour ด้านหลัง"),
  row("the-devil-wears-prada-v9", "The Devil Wears Prada V9", "the-devil-wears-prada", "Regular", 1090, "tdwp-tee-v9", undefined, "เสื้อวง The Devil Wears Prada ลายหน้าสีเหลือง-แดง"),
  row("the-devil-wears-prada-v10", "The Devil Wears Prada V10", "the-devil-wears-prada", "Regular", 1090, "tdwp-tee-v10", undefined, "เสื้อวง The Devil Wears Prada ลายขาวบนดำ"),
  row("underoath-tee-v11", "Underoath Tee V11", "underoath", "Regular", 1090, "underoath-tee-v11", undefined, "เสื้อวง Underoath ลายเหลือง หน้า-หลัง"),
];

export const demoCollections: Collection[] = [
  { slug: C, name: "Rock Alarm 2027", description: "เสื้อ Rock Alarm Festival 2027 · พรีออเดอร์ 25.12.2026 · เทศกาล 06.02.2027", image: "/images/ra27-keyvisual.jpg" },
];

const p = (slug: string) => `/products/${slug}/`;
const c = `/collections/${C}/`;

export const demoSite: Site = {
  settings: {
    topbar_title: "Rock Alarm 2027",
    topbar_text: "Festival merch by PrintPro · Pre-order 25.12.2026 · Festival 06.02.2027",
    topbar_link: c,
    preorder_date: "2026-12-25T00:00",
    festival_date: "2027-02-06T00:00",
    marquee: "PRE-ORDER ROCK ALARM 2027 OPENS 25.12.2026\nFREE SHIPPING ON ORDERS OVER ฿1,500\nCLICK TO SUBSCRIBE TO OUR EMAIL FOR 10% OFF YOUR FIRST ORDER\nALL IN ONE MERCH SOLUTION",
    free_ship: "1500",
    contact_email: "printpro@chaiyaboon.com",
    contact_line: "https://lin.ee/JXKVmm4",
    facebook: "", instagram: "", tiktok: "",
    collection_logo: "/images/ra-wordmark-white.png",
  },
  slides: [
    { id: 1, title: "Rock Alarm 2027", image: "/images/ra27-keyvisual.jpg", link: c, wordmark: false },
    { id: 2, title: "Fade Tee V4", image: img("ra-fade-tee-v4"), link: p("rock-alarm-fade-tee-v4"), wordmark: true, position: "center 42%" },
    { id: 3, title: "Saosin Fade Tee V6", image: img("saosin-fade-tee-v6"), link: p("saosin-fade-tee-v6"), wordmark: true, position: "center 45%" },
  ],
  tiles: [
    { id: 1, title: "Rock Alarm 2027", image: "/images/ra27-keyvisual-square.jpg", link: c, wordmark: false },
    { id: 2, title: "Fade Tee V2", image: img("ra-fade-tee-v2"), link: p("rock-alarm-fade-tee-v2"), wordmark: true },
    { id: 3, title: "Black Tee V1", image: img("ra-black-tee-v1"), link: p("rock-alarm-black-tee-v1"), wordmark: false },
    { id: 4, title: "Saosin", image: img("saosin-black-tee-v5"), link: `${c}?band=saosin`, wordmark: false },
    { id: 5, title: "Suicide Silence", image: img("suicide-silence-tee-v7"), link: `${c}?band=suicide-silence`, wordmark: false },
    { id: 6, title: "The Devil Wears Prada", image: img("tdwp-tee-v9"), link: `${c}?band=the-devil-wears-prada`, wordmark: false },
    { id: 7, title: "Suicide Silence V8", image: img("suicide-silence-tee-v8"), link: p("suicide-silence-tee-v8"), wordmark: false },
    { id: 8, title: "Underoath", image: img("underoath-tee-v11"), link: `${c}?band=underoath`, wordmark: false },
  ],
  pages: [
    { title: "Pre-order FAQ", slug: "pre-order-faq" }, { title: "FAQ", slug: "faq" }, { title: "Contact", slug: "contact" },
    { title: "Shipping Policy", slug: "shipping-policy" }, { title: "Returns & Exchanges", slug: "returns-exchanges" },
    { title: "Size Guide", slug: "size-guide" }, { title: "Terms & Conditions", slug: "terms-conditions" }, { title: "Privacy Policy", slug: "privacy-policy" },
  ],
  checkoutUrl: null,
};

export const demoPage = (slug: string): Page | null => {
  const pg = demoSite.pages.find((x) => x.slug === slug);
  return pg ? { slug, title: pg.title, content: "<p><em>เนื้อหาหน้านี้จะมาจาก WordPress เมื่อเชื่อมต่อหลังบ้านแล้ว</em></p>" } : null;
};
