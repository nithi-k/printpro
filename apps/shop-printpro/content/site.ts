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
  { id: "ra27", title: "Rock Alarm 2027", image: "/images/ra27-keyvisual.jpg", link: COLLECTION, wordmark: false },
  // Add 2027 tee slides here once the artwork is ready
];

/* ── Home: square tiles grid ────────────────────────────────────────────── */
export const tiles: Card[] = [
  // 2027 tees go here once the artwork is ready (2026 tees removed from the shop)
];



/* ── Size guide: shown on every product page (SIZE GUIDE section) ── */
export const sizeGuide: L = {
  en: `
      <p>[TODO: check these measurements against the actual 2027 tees before launch]</p>
      <table>
        <thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead>
        <tbody>
          <tr><td>S</td><td>36</td><td>27</td></tr>
          <tr><td>M</td><td>38</td><td>28</td></tr>
          <tr><td>L</td><td>40</td><td>29</td></tr>
          <tr><td>XL</td><td>42</td><td>30</td></tr>
          <tr><td>2XL</td><td>44</td><td>31</td></tr>
          <tr><td>3XL</td><td>46</td><td>32</td></tr>
        </tbody>
      </table>`,
  th: `
      <p>[TODO: ตรวจขนาดกับเสื้อจริงปี 2027 ก่อนเปิดขาย]</p>
      <table>
        <thead><tr><th>ไซส์</th><th>รอบอก (นิ้ว)</th><th>ความยาว (นิ้ว)</th></tr></thead>
        <tbody>
          <tr><td>S</td><td>36</td><td>27</td></tr>
          <tr><td>M</td><td>38</td><td>28</td></tr>
          <tr><td>L</td><td>40</td><td>29</td></tr>
          <tr><td>XL</td><td>42</td><td>30</td></tr>
          <tr><td>2XL</td><td>44</td><td>31</td></tr>
          <tr><td>3XL</td><td>46</td><td>32</td></tr>
        </tbody>
      </table>`,
};
