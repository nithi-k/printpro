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
  ].join("\n"),
  free_ship: "1500", // fallback only — the real threshold is set in Platform admin › Stores › Shipping
  contact_email: "printpro@chaiyaboon.com",
  contact_line: "https://lin.ee/JXKVmm4",
  facebook: "https://www.facebook.com/PrintProTShirt/",
  instagram: "https://www.instagram.com/printprotshirt/",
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

/* ── Size guide: shown on every product page (SIZE GUIDE section) ── */
export const sizeGuide = `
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
      </table>`;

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
      <p>Questions about an order, a pre-order or merch for your brand or event? Get in touch.</p>
      <table>
        <tbody>
          <tr><td>Email</td><td><a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a></td></tr>
          <tr><td>Phone</td><td><a href="tel:+66839392356">+66 83 939 2356</a><br><a href="tel:+66863403699">+66 86 340 3699</a></td></tr>
          <tr><td>LINE</td><td><a href="https://lin.ee/JXKVmm4" target="_blank" rel="noopener">PrintPro</a></td></tr>
          <tr><td>Facebook</td><td><a href="https://www.facebook.com/PrintProTShirt/" target="_blank" rel="noopener">facebook.com/PrintProTShirt</a></td></tr>
          <tr><td>Instagram</td><td><a href="https://www.instagram.com/printprotshirt/" target="_blank" rel="noopener">@printprotshirt</a></td></tr>
        </tbody>
      </table>`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    html: `
<h2>Shipping Rates</h2>
<p>Shipping within Thailand is ฿50 for the first item and ฿10 for each additional item (for example, 3 tees = ฿70). Orders of ฿1,500 or more ship free.</p>
<h2>Order Processing</h2>
<p>In-stock orders ship within 1–2 business days. This is the time it takes us to dispatch your order.</p>
<h2>Pre-Orders and Mixed Orders</h2>
<p>Pre-order items ship according to the estimated window shown in your order confirmation.</p>
<p>For domestic orders that include both in-stock and pre-order items, we’ll aim to ship available items first. International orders ship together once all items are ready.</p>
<h2>Delivery Estimates</h2>
<p>Delivery dates for standard and international shipping are estimates provided by the carrier. Your package may occasionally arrive after the estimated delivery window.</p>
<h2>International Duties and Taxes</h2>
<p>Your local customs authority may apply import duties or taxes to international orders. Visit your local customs website for details about applicable charges and duty-free thresholds.</p>`,
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    html: `
<h2>When a Refund Is Available</h2>
<ul>
<li><strong>If we can’t fulfill your order</strong>, we’ll refund the full amount you paid.</li>
<li><strong>If you cancel before your order ships</strong>, we’ll deduct a 4.5% payment processing fee from your refund.</li>
<li><strong>Once your order has shipped</strong>, it’s no longer eligible for a refund.</li>
</ul>
<h2>How Long Refunds Take</h2>
<p>We issue refunds only to the account of the original purchaser.</p>
<table>
<thead>
<tr>
<th>Payment method</th>
<th>Estimated refund time</th>
</tr>
</thead>
<tbody>
<tr>
<td>Credit card</td>
<td>15–20 business days, depending on your card issuer’s billing cycle</td>
</tr>
<tr>
<td>Internet banking</td>
<td>About 7 business days</td>
</tr>
</tbody>
</table>`,
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    html: `
<p><strong>Business name:</strong> PrintPro by Chaiyaboon Brothers Group<br />
<strong>Last updated:</strong> 14 December 2026</p>
<p>These Terms and Conditions ("Terms") apply when you visit printpromerch.com or any PrintPro page that links to them (the "Site"), create an account, or buy from us. By using the Site or placing an order, you agree to these Terms together with our <a href="/pages/shipping-policy/">Shipping Policy</a>, <a href="/pages/refund-policy/">Refund Policy</a> and <a href="/pages/privacy-policy/">Privacy Policy</a>.</p>
<p>We may update these Terms from time to time. The version on this page, with the date above, is the one that applies. Orders already placed follow the Terms in force when you placed them.</p>
<h2>1. Who can use the Site</h2>
<p>You can browse without an account. To buy, you must be able to enter into a binding agreement under Thai law. If you are under 20, please shop with the consent of a parent or legal guardian.</p>
<h2>2. Your PrintPro account</h2>
<p>An account lets you check out faster and see your orders in one place. One account works across all stores run by Chaiyaboon Brothers Group.</p>
<ul>
<li>Keep your email and password to yourself. You are responsible for activity on your account.</li>
<li>Don't use someone else's account, or pretend to be another person or brand.</li>
<li>Tell us right away at <a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a> if you think someone else has used your account.</li>
<li>We may suspend or close an account that breaks these Terms, is used for fraud, or puts other customers at risk.</li>
</ul>
<h2>3. Using the Site fairly</h2>
<p>When you use the Site, please don't:</p>
<ul>
<li>Break the law, or use the Site for fraud or to buy with someone else's payment details.</li>
<li>Use bots, scripts or other automated tools to buy, reserve, scrape or monitor products, especially limited or pre-order items.</li>
<li>Overload, attack or try to get around the Site's security, or upload anything harmful such as malware.</li>
<li>Buy for resale in bulk, or place orders designed to get around per-customer limits.</li>
<li>Copy, frame or republish the Site or its content without our written permission.</li>
</ul>
<h2>4. Products, artwork and trademarks</h2>
<p>The Site, including its design, text, photos and the PrintPro name and logo, belongs to Chaiyaboon Brothers Group. Festival and artist names, logos and artwork used on official merchandise (for example, Rock Alarm Festival and the artists on the line-up) belong to their respective owners and are used under licence. Buying a product gives you the product itself — not the right to reproduce its artwork or use these names and logos.</p>
<h2>5. Orders and prices</h2>
<ul>
<li>Prices are shown in Thai baht (THB). Shipping is added at checkout as set out in our <a href="/pages/shipping-policy/">Shipping Policy</a>.</li>
<li>Your order confirmation means we've received your order. A contract is formed when we accept it, which happens when your payment is confirmed.</li>
<li>We may limit quantities per customer, per order or per address, and may decline or cancel an order — for example, if an item is out of stock, a price or description was wrong, payment fails, or the order looks fraudulent or breaks Section 3. If we cancel after you've paid, we refund you in full.</li>
<li>We try to show colours and print details accurately, but screens vary, and hand-finished prints can differ slightly from photos.</li>
<li>If we spot an error in a price or description, we may correct it. If it affects an order you've placed, we'll contact you before it ships so you can confirm or cancel.</li>
</ul>
<h2>6. Pre-orders</h2>
<p>Some products, including festival merchandise, are sold as pre-orders.</p>
<ul>
<li>Pre-order items are produced after the pre-order period closes. Each order ships, or is ready to collect where that option is offered, within the estimated window shown on the product page and in your order confirmation.</li>
<li>Windows are estimates. If production is delayed, we'll let you know by email with a new estimate.</li>
<li>Pre-order quantities may be limited, and sizes can sell out.</li>
<li>Cancellations and refunds for pre-orders follow our <a href="/pages/refund-policy/">Refund Policy</a>.</li>
</ul>
<h2>7. Payment</h2>
<p>Payments are processed securely by our payment provider (Omise). We don't see or store your full card number. Your order is confirmed only after the payment goes through.</p>
<h2>8. Shipping, refunds and privacy</h2>
<p>Delivery is covered by our <a href="/pages/shipping-policy/">Shipping Policy</a>, refunds and cancellations by our <a href="/pages/refund-policy/">Refund Policy</a>, and how we handle your personal information by our <a href="/pages/privacy-policy/">Privacy Policy</a>.</p>
<h2>9. Reviews, photos and posts</h2>
<p>If you send us or tag us in reviews, photos or posts about PrintPro products, you confirm you have the right to share them. You allow us to repost and use them, with credit where practical, on our Site and social media to show our products. We won't sell your content, and you can ask us to take it down at any time.</p>
<h2>10. Links to other sites</h2>
<p>The Site may link to other websites, such as festival, artist or social media pages. We don't control them and aren't responsible for their content or privacy practices.</p>
<h2>11. Our responsibility to you</h2>
<p>We work to keep the Site accurate, secure and available, but we can't promise it will always be uninterrupted or error-free. To the extent permitted by Thai law:</p>
<ul>
<li>We are not liable for indirect or unforeseeable loss, or for delays caused by events outside our reasonable control, such as carrier delays, natural disasters or system outages.</li>
<li>Our total liability for any order is limited to the amount you paid for that order.</li>
</ul>
<p>Nothing in these Terms limits your rights as a consumer under Thai law, or our liability where the law doesn't allow it to be limited.</p>
<h2>12. If you break these Terms</h2>
<p>If you break these Terms, we may cancel related orders, suspend or close your account, and take any action the law allows. You are responsible for loss you cause us by breaking these Terms or the law.</p>
<h2>13. Governing law</h2>
<p>These Terms are governed by the laws of Thailand. If a problem comes up, please contact us first — most issues can be solved quickly. Any dispute we can't resolve will be handled by the courts of Thailand.</p>
<h2>14. Contact us</h2>
<table>
<thead>
<tr>
<th></th>
<th></th>
</tr>
</thead>
<tbody>
<tr>
<td>Email</td>
<td><a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a></td>
</tr>
<tr>
<td>Phone</td>
<td><a href="tel:+66839392356">+66 83 939 2356</a> · <a href="tel:+66863403699">+66 86 340 3699</a></td>
</tr>
<tr>
<td>LINE</td>
<td><a href="https://lin.ee/JXKVmm4" target="_blank" rel="noopener">PrintPro</a></td>
</tr>
</tbody>
</table>`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    html: `
<p><strong>Business name:</strong> PrintPro by Chaiyaboon Brothers Group<br />
<strong>Last updated:</strong> 14 December 2026</p>
<p>This Privacy Policy explains how we collect, use, share, and retain personal information when you use a website or app that displays this policy, place an order, attend an event we support, or contact us online or offline.</p>
<h2>1. Information we collect</h2>
<p>The information we collect depends on how you interact with us.</p>
<table>
<thead>
<tr>
<th>Category</th>
<th>Examples</th>
</tr>
</thead>
<tbody>
<tr>
<td>Contact and account details</td>
<td>Name, email address, phone number, billing or shipping address, and account identifiers</td>
</tr>
<tr>
<td>Purchases and payments</td>
<td>Products or tickets ordered, ticket transfers, transaction history, and billing or payment information submitted at checkout</td>
</tr>
<tr>
<td>Communications and public posts</td>
<td>Customer support messages, survey responses, reviews, and comments you post on our services or social media</td>
</tr>
<tr>
<td>Preferences and demographic information</td>
<td>Product and event interests, age range, and other demographic details you choose to share in surveys</td>
</tr>
<tr>
<td>Accessibility information</td>
<td>Details you provide when requesting accommodations for an event, which may include health-related information</td>
</tr>
<tr>
<td>Device and browsing information</td>
<td>IP address, browser and device details, referring and exit pages, interactions with our services, and location information where available through your device or app settings</td>
</tr>
</tbody>
</table>
<p>We receive information directly from you when you shop, register, enter a promotion, or contact us. Our websites and apps may also collect information through cookies, web beacons, and similar technologies. We may receive information from social media platforms, analytics providers, event partners, advertising partners, data brokers, and other service providers when they support a feature or service you use or otherwise provide information to us.</p>
<h2>2. How we use information</h2>
<p>We use personal information to:</p>
<ul>
<li>Process payments and orders, deliver products or tickets, and provide customer support.</li>
<li>Send order confirmations, account notices, and updates about our terms or privacy practices.</li>
<li>Manage events, registrations, promotions, and requests for accessibility support.</li>
<li>Provide features you request, such as referrals or gift cards. If you provide someone else's information for one of these features, we use it to fulfill that request.</li>
<li>Understand how people use our services, improve the shopping experience, and personalize content.</li>
<li>Send offers, product announcements, newsletters, or app notifications according to your preferences and applicable law. If you enable location access in an app, we may use it to notify you about nearby events.</li>
<li>Investigate suspected fraud or unlawful activity, protect our customers and systems, enforce our agreements, and meet our legal obligations.</li>
</ul>
<p>We may combine information from different sources for these purposes. We limit our use and disclosure of sensitive personal information to providing the goods or services you request and other limited purposes permitted by applicable law.</p>
<h2>3. When we share information</h2>
<table>
<thead>
<tr>
<th>Recipient</th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td>Affiliated companies</td>
<td>Support the operation of our stores, services, or events</td>
</tr>
<tr>
<td>Service providers</td>
<td>Process payments, fulfill orders, host our services, provide technical support, or analyze how our services are used</td>
</tr>
<tr>
<td>Event and commercial partners</td>
<td>Support an event or a related service, such as merchandise or ticket insurance, where applicable</td>
</tr>
<tr>
<td>Buyers and sellers</td>
<td>Complete an order when you use a ticket resale feature, where available</td>
</tr>
<tr>
<td>Advertising and data partners</td>
<td>Measure campaigns, personalize advertising, or support marketing, subject to applicable law and your choices</td>
</tr>
<tr>
<td>Authorities and other parties</td>
<td>Respond to lawful requests, investigate suspected fraud, or protect legal rights and safety</td>
</tr>
<tr>
<td>A prospective or actual business successor</td>
<td>Support a sale or transfer of all or part of the business</td>
</tr>
</tbody>
</table>
<p>Partners that use information for their own services may handle it under their own privacy policies. We provide advance notice if we plan to share information for a purpose outside this policy.</p>
<h2>4. Your settings and privacy rights</h2>
<p><strong>Marketing emails.</strong> Use the unsubscribe link in a promotional email or update your account preferences where available. We may still send messages about orders, accounts, or services you use.</p>
<p><strong>Cookies and mobile settings.</strong> You can manage cookies through your browser and through any privacy controls available on our site. You can manage location permissions and push notifications in your device settings. Our services do not respond to browser “Do Not Track” signals.</p>
<p><strong>Requests about your personal information.</strong> Depending on where you live, you may have the right to:</p>
<ul>
<li>Ask what personal information we collect, disclose, sell, or share.</li>
<li>Request access to your personal information or ask us to correct or delete it.</li>
<li>Opt out of the sale or sharing of personal information, targeted advertising, or certain types of profiling.</li>
<li>Appeal a decision about your request where applicable.</li>
<li>Exercise your privacy rights without discrimination.</li>
</ul>
<p>Use the contact section below to submit a request or appeal. To verify a request, we may compare the name and email address you provide with our records or ask you to confirm your request by email. We may require additional information depending on the type of request. If an authorized agent submits a request for you, we may ask for proof of authorization and verify your identity directly. We respond within the timeframe required by applicable law.</p>
<h2>5. Additional U.S. state disclosures</h2>
<p>Where applicable, California residents can request to opt out of the sale or sharing of personal information under the California Consumer Privacy Act. California residents with an established business relationship may also be able to request information about disclosures for third parties’ direct marketing under California’s “Shine the Light” law. Oregon residents may be entitled to additional information about third parties who receive their personal information. Use the contact section below to make a request.</p>
<table>
<thead>
<tr>
<th>Category</th>
<th>Examples of business-purpose disclosures</th>
<th>Examples of information that may be sold or shared under applicable state law</th>
</tr>
</thead>
<tbody>
<tr>
<td>Identifiers</td>
<td>Contact details, IP addresses, and identifiers disclosed to technical providers or business partners</td>
<td>Contact or online identifiers provided to business partners, advertising partners, or data brokers</td>
</tr>
<tr>
<td>Commercial information</td>
<td>Customer support interactions, purchases, and preferences disclosed to service providers or business partners</td>
<td>Transaction information and preferences provided to business or advertising partners</td>
</tr>
<tr>
<td>Internet or electronic activity</td>
<td>Cookie, web beacon, and device information disclosed to technical or analytics providers</td>
<td>Cookie and device information provided to advertising or data partners</td>
</tr>
</tbody>
</table>
<h2>6. Retention and security</h2>
<p>We retain personal information for as long as needed to provide our services, keep our systems secure, maintain required records, resolve disputes, enforce agreements, and comply with our obligations. Some purchase records may remain on file for accounting or tax purposes after an account is deleted. We securely delete information when the applicable retention period ends.</p>
<p>We use safeguards appropriate to the type of information we handle. If you suspect someone has created an account in your name or accessed your account without permission, use the contact section below to let us know.</p>
<h2>7. International transfers and third-party services</h2>
<p>We or our service providers may store or process personal information in the United States and other countries. Privacy laws may differ between the country where information is processed and the country where you live.</p>
<p>Our services may contain links to, or content from, third-party websites and services. Those third parties may use their own cookies or similar technologies. Their privacy policies explain how they handle information.</p>
<h2>8. Children’s privacy</h2>
<p>Our websites and apps are intended for adults. We do not knowingly collect personal information from children under 16. Parents or legal guardians who believe a child under 16 has provided personal information can contact us using the details below.</p>
<h2>9. Contact us</h2>
<p>For privacy questions, requests, or appeals, use the details below. Keep payment card numbers and other sensitive information out of your message.</p>
<table>
<thead>
<tr>
<th>Contact</th>
<th></th>
</tr>
</thead>
<tbody>
<tr>
<td>Email</td>
<td><a href="mailto:printpro@chaiyaboon.com">printpro@chaiyaboon.com</a></td>
</tr>
</tbody>
</table>
<h2>10. Changes to this policy</h2>
<p>We may revise this policy as our practices change. We will post the current version on our website and provide notice of material changes when required by applicable law.</p>`,
  },
];
