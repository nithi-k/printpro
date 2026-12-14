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

const COLLECTION = "/collections/rock-alarm-2027/";
const product = (slug: string) => `/products/${slug}/`;
const shot = (file: string) => `/images/products/${file}.jpg`;

/* ── Top bar, countdown, marquee, contact ───────────────────────────────── */
export const settings: SiteSettings = {
  topbar_title: "Rock Alarm 2027",
  topbar_text: "Festival merch by PrintPro · Pre-order 25.12.2026 · Festival 06.02.2027",
  topbar_link: COLLECTION,
  preorder_date: "2026-12-25T00:00", // countdown target (Bangkok time)
  festival_date: "2027-02-06T00:00",
  // One line = one message in the scrolling bar
  marquee: [
    "PRE-ORDER ROCK ALARM 2027 OPENS 25.12.2026",
    "FREE SHIPPING ON ORDERS OVER ฿1,500",
    "CLICK TO SUBSCRIBE TO OUR EMAIL FOR 10% OFF YOUR FIRST ORDER",
    "ALL IN ONE MERCH SOLUTION",
  ].join("\n"),
  free_ship: "1500", // fallback only — the real threshold is set in Platform admin › Stores › Shipping
  contact_email: "printpro@chaiyaboon.com",
  contact_line: "https://lin.ee/JXKVmm4",
  facebook: "",
  instagram: "",
  tiktok: "",
  collection_logo: "/images/ra-wordmark-white.png",
};

/* ── Home: hero slider (top) ────────────────────────────────────────────── */
// wordmark: true → shows the Rock Alarm logo over the image. position: CSS object-position.
export const slides: Card[] = [
  { id: "ra27", title: "Rock Alarm 2027", image: "/images/ra27-keyvisual.jpg", link: COLLECTION, wordmark: false },
  { id: "v4", title: "Fade Tee V4", image: shot("ra-fade-tee-v4"), link: product("rock-alarm-fade-tee-v4"), wordmark: true, position: "center 42%" },
  { id: "v6", title: "Saosin Fade Tee V6", image: shot("saosin-fade-tee-v6"), link: product("saosin-fade-tee-v6"), wordmark: true, position: "center 45%" },
];

/* ── Home: square tiles grid ────────────────────────────────────────────── */
const band = (slug: string) => `${COLLECTION}?band=${slug}`;
export const tiles: Card[] = [
  { id: 1, title: "Rock Alarm 2027", image: "/images/ra27-keyvisual-square.jpg", link: COLLECTION, wordmark: false },
  { id: 2, title: "Fade Tee V2", image: shot("ra-fade-tee-v2"), link: product("rock-alarm-fade-tee-v2"), wordmark: true },
  { id: 3, title: "Black Tee V1", image: shot("ra-black-tee-v1"), link: product("rock-alarm-black-tee-v1"), wordmark: false },
  { id: 4, title: "Saosin", image: shot("saosin-black-tee-v5"), link: band("saosin"), wordmark: false },
  { id: 5, title: "Suicide Silence", image: shot("suicide-silence-tee-v7"), link: band("suicide-silence"), wordmark: false },
  { id: 6, title: "The Devil Wears Prada", image: shot("tdwp-tee-v9"), link: band("the-devil-wears-prada"), wordmark: false },
  { id: 7, title: "Suicide Silence V8", image: shot("suicide-silence-tee-v8"), link: product("suicide-silence-tee-v8"), wordmark: false },
  { id: 8, title: "Underoath", image: shot("underoath-tee-v11"), link: band("underoath"), wordmark: false },
];

/* ── Info pages: /pages/<slug>/ (listed in the left menu, in this order) ── */
// html: plain HTML. Headings <h2>, paragraphs <p>, lists <ul><li>, tables <table>.
export type ContentPage = { slug: string; title: string; html: string };

export const pages: ContentPage[] = [
  {
    slug: "pre-order-faq",
    title: "Pre-order FAQ",
    html: `
      <h2>What is a pre-order?</h2>
      <p>You order and pay in advance, then receive your items in the shipping round or pick them up at our booth at the festival.</p>
      <h2>When do pre-orders open?</h2>
      <p>25 December 2026. [TODO: pre-order closing date]</p>
      <h2>When will I get my order?</h2>
      <p>[TODO: shipping rounds / booth pick-up dates]</p>`,
  },
  {
    slug: "faq",
    title: "FAQ",
    html: `
      <h2>How can I pay?</h2>
      <p>PromptPay QR and credit/debit cards (Visa, Mastercard, JCB).</p>
      <h2>How do I track my order?</h2>
      <p>After checkout you get a link to your order page — bookmark it to check the status, or contact us with your order number (e.g. PP-000123).</p>
      <h2>[TODO: more questions]</h2>
      <p>[Answer]</p>`,
  },
  {
    slug: "contact",
    title: "Contact",
    html: `
      <p>Email <a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a></p>
      <p>LINE: <a href="https://lin.ee/JXKVmm4" target="_blank" rel="noopener">PrintPro</a></p>
      <p>[TODO: phone / opening hours]</p>`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    html: `
      <p>Shipping is ฿50 for the first item and ฿10 for each additional item (e.g. 3 tees = ฿70).</p>
      <p>Free shipping nationwide on orders of ฿1,500 or more.</p>
      <p>Pre-order items ship in rounds. [TODO: shipping rounds and carrier]</p>`,
  },
  {
    slug: "returns-exchanges",
    title: "Returns & Exchanges",
    html: `<p>[TODO: return/exchange terms — e.g. how many days to exchange a size, item condition, who pays return shipping]</p>`,
  },
  {
    slug: "size-guide",
    title: "Size Guide",
    html: `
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
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    html: `<p>[TODO: terms and conditions — have legal review]</p>`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    html: `<p>[TODO: PDPA privacy policy — data collected (name, email, phone, address), purpose, retention period, how to request deletion — have legal review]</p>`,
  },
];
