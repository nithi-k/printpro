// Demo products — used when the Commerce API is not set or can't be reached,
// so the shop still runs without the back office. Real products live in WooCommerce.
import type { Collection, Product } from "./types";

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
  row("rock-alarm-black-tee-v1", "Rock Alarm Black Tee V1", "rock-alarm", "Regular", 690, "ra-black-tee-v1", "New", "Black regular-fit tee with a full front print and the full festival line-up on the back."),
  row("rock-alarm-fade-tee-v2", "Rock Alarm Fade Tee V2", "rock-alarm", "Oversize", 890, "ra-fade-tee-v2", "Best Seller", "Vintage washed oversized tee with a full front print and the line-up on the back."),
  row("rock-alarm-fade-tee-v4", "Rock Alarm Fade Tee V4", "rock-alarm", "Oversize", 890, "ra-fade-tee-v4", "New", "Washed oversized tee with a black-and-white dove, heart and gear print, line-up on the back."),
  row("saosin-black-tee-v5", "Saosin Black Tee V5", "saosin", "Regular", 1090, "saosin-black-tee-v5", undefined, "Black Saosin band tee with a line-art rose on the chest and full back."),
  row("saosin-fade-tee-v6", "Saosin Fade Tee V6", "saosin", "Oversize", 1290, "saosin-fade-tee-v6", "Limited", "Washed oversized Saosin band tee with a cowboy-on-a-bull print."),
  row("suicide-silence-tee-v7", "Suicide Silence Tee V7", "suicide-silence", "Regular", 1090, "suicide-silence-tee-v7", undefined, "Suicide Silence band tee with a green print and “Where is your God?” on the back."),
  row("suicide-silence-tee-v8", "Suicide Silence Tee V8", "suicide-silence", "Regular", 1090, "suicide-silence-tee-v8", undefined, "Suicide Silence band tee with an Asia Tour print on the back."),
  row("the-devil-wears-prada-v9", "The Devil Wears Prada V9", "the-devil-wears-prada", "Regular", 1090, "tdwp-tee-v9", undefined, "The Devil Wears Prada band tee with a yellow-and-red front print."),
  row("the-devil-wears-prada-v10", "The Devil Wears Prada V10", "the-devil-wears-prada", "Regular", 1090, "tdwp-tee-v10", undefined, "The Devil Wears Prada band tee, white print on black."),
  row("underoath-tee-v11", "Underoath Tee V11", "underoath", "Regular", 1090, "underoath-tee-v11", undefined, "Underoath band tee with a yellow front-and-back print."),
];

export const demoCollections: Collection[] = [
  { slug: C, name: "Rock Alarm 2027", description: "Rock Alarm Festival 2027 tees · Pre-order 16.01.2027 · Festival 06.02.2027", image: "/images/ra27-keyvisual.jpg" },
];
