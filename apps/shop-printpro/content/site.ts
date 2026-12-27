/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PrintPro website content — edit here, then deploy.
 *  (Products, prices, sizes and stock are NOT here: they live in WooCommerce.)
 *
 *  Images: put files in public/images/ and use "/images/<file>".
 *  Links: product → "/products/<slug>/", collection → "/collections/<slug>/".
 *  Text marked [TODO] still needs real content before launch.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { Card, SiteSettings } from "@cbg/commerce-sdk";
import type { L, Locale } from "@/lib/i18n";

const COLLECTION = "/collections/rock-alarm-2027/";
const product = (slug: string) => `/products/${slug}/`;
const shot = (file: string) => `/images/products/${file}.jpg`;
const ra27 = (file: string) => `/images/ra27/${file}.jpg`;

/* ── Top bar, countdown, marquee, contact ───────────────────────────────── */
export const settings: SiteSettings = {
  topbar_title: "Rock Alarm 2027",
  topbar_text: "Festival merch by PrintPro · Pre-order 16.01.2027 · Festival 06.02.2027",
  topbar_link: COLLECTION,
  preorder_date: "2027-01-16T00:00", // countdown target (Bangkok time)
  festival_date: "2027-02-06T00:00",
  // One line = one message in the scrolling bar
  marquee: [
    "PRE-ORDER ROCK ALARM 2027 OPENS 16.01.2027",
    "FREE SHIPPING ON ORDERS OVER ฿1,500",
    "DM @PRINTPROTSHIRT ON INSTAGRAM FOR 10% OFF",
  ].join("\n"),
  free_ship: "1500", // fallback only — the real threshold is set in Platform admin › Stores › Shipping
  contact_email: "support@printpromerch.com",
  contact_line: "https://lin.ee/JXKVmm4",
  facebook: "https://www.facebook.com/PrintProTShirt/",
  instagram: "https://www.instagram.com/printprotshirt/",
  tiktok: "",
  collection_logo: "/images/ra-wordmark-white.png",
};

/* Thai text for the settings above (anything not listed here stays as above). */
export const settingsText: Partial<Record<Locale, Partial<SiteSettings>>> = {
  th: {
    topbar_text: "เมิร์ชเทศกาลโดย PrintPro · พรีออเดอร์ 16.01.2027 · เทศกาล 06.02.2027",
    marquee: [
      "พรีออเดอร์ ROCK ALARM 2027 เปิด 16.01.2027",
      "ส่งฟรีเมื่อสั่งครบ ฿1,500",
      "ทัก DM IG @PRINTPROTSHIRT รับโค้ดลด 10%",
    ].join("\n"),
  },
};

/* ── Home: hero slider (top) ────────────────────────────────────────────── */
// wordmark: true → shows the Rock Alarm logo over the image. position: CSS object-position.
export const slides: Card[] = [
  { id: "ra27-merch", title: "Rock Alarm 2027 Official Merchandise — coming soon", image: ra27("all-merch"), link: COLLECTION, wordmark: false, comingSoon: true },
];

/* ── Home: square tiles grid ────────────────────────────────────────────── */
export const tiles: Card[] = [
  { id: "ra01", title: "RA01 Black Tee", image: ra27("ra01-black-regular-tee"), link: product("rock-alarm-2027-ra01-black-tee"), wordmark: false },
  { id: "ra02", title: "RA02 Snow Fade", image: ra27("ra02-black-snow-fade-wordmark"), link: product("rock-alarm-2027-ra02-snow-fade-wordmark"), wordmark: false },
  { id: "ra03", title: "RA03 Snow Fade", image: ra27("ra03-black-snow-fade-ra"), link: product("rock-alarm-2027-ra03-snow-fade-ra-logo"), wordmark: false },
  { id: "ra04", title: "RA04 Black Tee", image: ra27("ra04-black-regular-wordmark"), link: product("rock-alarm-2027-ra04-black-tee-wordmark"), wordmark: false },
  { id: "ra05", title: "RA05 Black Tee", image: ra27("ra05-black-regular-ra"), link: product("rock-alarm-2027-ra05-black-tee-ra-logo"), wordmark: false },
  { id: "ra06", title: "RA06 White Tee", image: ra27("ra06-white-regular-wordmark"), link: product("rock-alarm-2027-ra06-white-tee-wordmark"), wordmark: false },
  { id: "ra07", title: "RA07 White Tee", image: ra27("ra07-white-regular-ra"), link: product("rock-alarm-2027-ra07-white-tee-ra-logo"), wordmark: false },
  { id: "cap", title: "RA Cap", image: ra27("ra-cap"), link: product("rock-alarm-2027-ra-cap"), wordmark: false },
];



/* ── Size guide: shown on every product page (SIZE GUIDE section) ── */
/* ── Size guide: shown on every product page (SIZE GUIDE section), picked by the product's fit ──
   Measurements from the Rock Alarm 2027 merch cards (inches, garment laid flat). */
export const sizeGuides: Record<"regular" | "snowFade" | "freeSize", L> = {
  regular: {
    en: `<p>Regular fit tee</p><table><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody><tr><td>S</td><td>36 ¼</td><td>26 ½</td></tr><tr><td>M</td><td>38 ½</td><td>27 ¼</td></tr><tr><td>L</td><td>41</td><td>28 ¾</td></tr><tr><td>XL</td><td>43 ¼</td><td>29 ½</td></tr><tr><td>2XL</td><td>45 ¾</td><td>30 ¼</td></tr><tr><td>3XL</td><td>48</td><td>31 ½</td></tr><tr><td>4XL</td><td>51 ¼</td><td>32 ¾</td></tr><tr><td>5XL</td><td>55</td><td>33 ½</td></tr></tbody></table>`,
    th: `<p>เสื้อทรง Regular</p><table><thead><tr><th>ไซส์</th><th>รอบอก (นิ้ว)</th><th>ความยาว (นิ้ว)</th></tr></thead><tbody><tr><td>S</td><td>36 ¼</td><td>26 ½</td></tr><tr><td>M</td><td>38 ½</td><td>27 ¼</td></tr><tr><td>L</td><td>41</td><td>28 ¾</td></tr><tr><td>XL</td><td>43 ¼</td><td>29 ½</td></tr><tr><td>2XL</td><td>45 ¾</td><td>30 ¼</td></tr><tr><td>3XL</td><td>48</td><td>31 ½</td></tr><tr><td>4XL</td><td>51 ¼</td><td>32 ¾</td></tr><tr><td>5XL</td><td>55</td><td>33 ½</td></tr></tbody></table>`,
  },
  snowFade: {
    en: `<p>Snow Fade tee (washed)</p><table><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody><tr><td>M</td><td>42</td><td>27</td></tr><tr><td>L</td><td>44</td><td>27</td></tr><tr><td>XL</td><td>48</td><td>28</td></tr><tr><td>2XL</td><td>50</td><td>30</td></tr><tr><td>3XL</td><td>52</td><td>31</td></tr><tr><td>4XL</td><td>54</td><td>32 ½</td></tr></tbody></table>`,
    th: `<p>เสื้อ Snow Fade (ฟอกสี)</p><table><thead><tr><th>ไซส์</th><th>รอบอก (นิ้ว)</th><th>ความยาว (นิ้ว)</th></tr></thead><tbody><tr><td>M</td><td>42</td><td>27</td></tr><tr><td>L</td><td>44</td><td>27</td></tr><tr><td>XL</td><td>48</td><td>28</td></tr><tr><td>2XL</td><td>50</td><td>30</td></tr><tr><td>3XL</td><td>52</td><td>31</td></tr><tr><td>4XL</td><td>54</td><td>32 ½</td></tr></tbody></table>`,
  },
  freeSize: {
    en: `<p>One size (FREE SIZE).</p>`,
    th: `<p>ขนาดเดียว (FREE SIZE)</p>`,
  },
};
export const sizeGuideFor = (p: { fit?: string; sizes: string[] }) =>
  /snow\s*fade/i.test(p.fit ?? "") ? sizeGuides.snowFade : p.sizes.length === 1 && /free/i.test(p.sizes[0]) ? sizeGuides.freeSize : sizeGuides.regular;

