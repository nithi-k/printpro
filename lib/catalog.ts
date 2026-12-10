// ─────────────────────────────────────────────────────────────
// Catalogue — edit products, prices and photos here.
// MOCKUP: Rock Alarm 2026 tees stand in for the 2027 range until the
// 2027 designs and photos are ready. Swap `image` and `name` per product.
// ─────────────────────────────────────────────────────────────

export const FESTIVAL_DATE = "2027-02-06T00:00:00+07:00";
export const PREORDER_OPENS = "2026-12-25T00:00:00+07:00";
export const FREE_SHIP = 1500;

export const COLLECTION = {
  slug: "rock-alarm-2027",
  name: "Rock Alarm 2027",
  keyVisual: "/images/ra27-keyvisual.jpg",
  keyVisualSquare: "/images/ra27-keyvisual-square.jpg",
  wordmarkWhite: "/images/ra-wordmark-white.png",
  wordmarkBlack: "/images/ra-wordmark-black.png",
};

export const BANDS = {
  "rock-alarm": "Rock Alarm",
  saosin: "Saosin",
  "suicide-silence": "Suicide Silence",
  tdwp: "The Devil Wears Prada",
  underoath: "Underoath",
} as const;
export type Band = keyof typeof BANDS;

export type Product = {
  slug: string;
  name: string;
  band: Band;
  fit: "Regular" | "Oversize";
  price: number;
  image: string;
  badge?: "NEW" | "BEST SELLER" | "LIMITED";
  sizes: string[];
  details: string;
};

const S = ["S", "M", "L", "XL", "2XL", "3XL"];
const img = (f: string) => `/images/products/${f}.jpg`;

export const products: Product[] = [
  { slug: "rock-alarm-black-tee-v1", name: "Rock Alarm Black Tee V1", band: "rock-alarm", fit: "Regular", price: 690, image: img("ra-black-tee-v1"), badge: "NEW", sizes: S,
    details: "เสื้อยืดสีดำทรงปกติ ลายหน้าเต็มตัว ด้านหลังเป็นไลน์อัพศิลปินทั้งหมดของงาน" },
  { slug: "rock-alarm-fade-tee-v2", name: "Rock Alarm Fade Tee V2", band: "rock-alarm", fit: "Oversize", price: 890, image: img("ra-fade-tee-v2"), badge: "BEST SELLER", sizes: S,
    details: "เสื้อฟอกสีวินเทจทรง Oversize ลายหน้าเต็มตัว ด้านหลังไลน์อัพศิลปิน" },
  { slug: "rock-alarm-fade-tee-v4", name: "Rock Alarm Fade Tee V4", band: "rock-alarm", fit: "Oversize", price: 890, image: img("ra-fade-tee-v4"), badge: "NEW", sizes: S,
    details: "เสื้อฟอกสีทรง Oversize ลายนกพิราบขาว-ดำ หัวใจและเฟือง ด้านหลังไลน์อัพศิลปิน" },
  { slug: "saosin-black-tee-v5", name: "Saosin Black Tee V5", band: "saosin", fit: "Regular", price: 1090, image: img("saosin-black-tee-v5"), sizes: S,
    details: "เสื้อวง Saosin สีดำ ลายเส้นดอกกุหลาบ หน้าอกและเต็มหลัง" },
  { slug: "saosin-fade-tee-v6", name: "Saosin Fade Tee V6", band: "saosin", fit: "Oversize", price: 1290, image: img("saosin-fade-tee-v6"), badge: "LIMITED", sizes: S,
    details: "เสื้อวง Saosin ฟอกสีทรง Oversize ลายคาวบอยขี่กระทิง" },
  { slug: "suicide-silence-tee-v7", name: "Suicide Silence Tee V7", band: "suicide-silence", fit: "Regular", price: 1090, image: img("suicide-silence-tee-v7"), sizes: S,
    details: "เสื้อวง Suicide Silence ลายสีเขียว ด้านหลัง “Where is your God?”" },
  { slug: "suicide-silence-tee-v8", name: "Suicide Silence Tee V8", band: "suicide-silence", fit: "Regular", price: 1090, image: img("suicide-silence-tee-v8"), sizes: S,
    details: "เสื้อวง Suicide Silence ลาย Asia Tour ด้านหลัง" },
  { slug: "the-devil-wears-prada-v9", name: "The Devil Wears Prada V9", band: "tdwp", fit: "Regular", price: 1090, image: img("tdwp-tee-v9"), sizes: S,
    details: "เสื้อวง The Devil Wears Prada ลายหน้าสีเหลือง-แดง" },
  { slug: "the-devil-wears-prada-v10", name: "The Devil Wears Prada V10", band: "tdwp", fit: "Regular", price: 1090, image: img("tdwp-tee-v10"), sizes: S,
    details: "เสื้อวง The Devil Wears Prada ลายขาวบนดำ" },
  { slug: "underoath-tee-v11", name: "Underoath Tee V11", band: "underoath", fit: "Regular", price: 1090, image: img("underoath-tee-v11"), sizes: S,
    details: "เสื้อวง Underoath ลายเหลือง หน้า-หลัง พร้อมวันที่แสดงที่กรุงเทพฯ" },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const thb = (n: number) => `฿${n.toLocaleString("en-US")}.00 THB`;
