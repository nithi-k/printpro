/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PrintPro website content — edit here, then deploy.
 *  (Products, prices, sizes and stock are NOT here: they live in WooCommerce.)
 *
 *  Images: put files in public/images/ and use "/images/<file>".
 *  Links: product → "/products/<slug>/", collection → "/collections/<slug>/".
 *  Text marked [ใส่…] / [TODO] still needs real content before launch.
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
      <h2>พรีออเดอร์คืออะไร</h2>
      <p>สั่งและชำระเงินล่วงหน้า แล้วรับสินค้าตามรอบจัดส่ง หรือรับที่บูธหน้างานในวันเทศกาล</p>
      <h2>เปิดพรีออเดอร์เมื่อไหร่</h2>
      <p>25 ธันวาคม 2026 [ใส่วันปิดรอบพรีออเดอร์]</p>
      <h2>ได้รับสินค้าเมื่อไหร่</h2>
      <p>[ใส่รอบจัดส่ง / วันรับที่บูธ]</p>`,
  },
  {
    slug: "faq",
    title: "FAQ",
    html: `
      <h2>ชำระเงินได้ทางไหนบ้าง</h2>
      <p>PromptPay QR และบัตรเครดิต/เดบิต (Visa, Mastercard, JCB)</p>
      <h2>ติดตามคำสั่งซื้อได้อย่างไร</h2>
      <p>หลังสั่งซื้อจะได้ลิงก์หน้าคำสั่งซื้อ เก็บลิงก์นั้นไว้เพื่อดูสถานะ หรือติดต่อทีมงานพร้อมเลขคำสั่งซื้อ (เช่น PP-000123)</p>
      <h2>[ใส่คำถามเพิ่ม]</h2>
      <p>[คำตอบ]</p>`,
  },
  {
    slug: "contact",
    title: "Contact",
    html: `
      <p>อีเมล <a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a></p>
      <p>LINE: <a href="https://lin.ee/JXKVmm4" target="_blank" rel="noopener">PrintPro</a></p>
      <p>[ใส่เบอร์โทร / เวลาทำการ]</p>`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    html: `
      <p>ค่าจัดส่งชิ้นแรก ฿50 ชิ้นถัดไปชิ้นละ ฿10 (เช่น 3 ตัว = ฿70)</p>
      <p>ส่งฟรีทั่วประเทศเมื่อสั่งซื้อครบ ฿1,500</p>
      <p>สินค้าพรีออเดอร์จัดส่งตามรอบ [ใส่รอบจัดส่งและบริษัทขนส่ง]</p>`,
  },
  {
    slug: "returns-exchanges",
    title: "Returns & Exchanges",
    html: `<p>[ใส่เงื่อนไขการเปลี่ยน/คืนสินค้า เช่น เปลี่ยนไซส์ได้ภายในกี่วัน สภาพสินค้า ใครออกค่าส่ง]</p>`,
  },
  {
    slug: "size-guide",
    title: "Size Guide",
    html: `
      <p>[ตรวจสอบตัวเลขกับไซส์จริงของเสื้อแต่ละทรงก่อนเปิดขาย]</p>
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
    html: `<p>[ใส่ข้อกำหนดและเงื่อนไขการใช้บริการ — ควรให้ฝ่ายกฎหมายตรวจ]</p>`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    html: `<p>[ใส่นโยบายความเป็นส่วนตัวตาม PDPA — ข้อมูลที่เก็บ (ชื่อ อีเมล เบอร์ ที่อยู่) วัตถุประสงค์ ระยะเวลาเก็บ ช่องทางติดต่อขอลบข้อมูล — ควรให้ฝ่ายกฎหมายตรวจ]</p>`,
  },
];
