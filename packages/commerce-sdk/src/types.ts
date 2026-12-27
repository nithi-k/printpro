// Shared domain types — the contract between every storefront and the Commerce API.

export type Product = {
  id: number;            // product ID in the store's backend (WooCommerce); 0 = demo data
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  images: string[];
  badge?: string;
  sizes: string[];
  soldOut?: string[];   // sizes currently out of stock
  fit?: string;
  band?: string;         // artist slug
  bandName?: string;
  details: string;       // short description (HTML)
  description?: string;  // full description (HTML)
  collection: string;    // collection slug
  inStock: boolean;
};

export type Collection = { slug: string; name: string; description: string; image?: string };

export type Card = { id: number | string; title: string; image: string | null; link: string; wordmark: boolean; position?: string;
  /** Hero only: show the whole image (not cropped) beside a "coming soon" message */
  comingSoon?: boolean };

export type SiteSettings = {
  topbar_title: string;
  topbar_text: string;
  topbar_link: string;
  preorder_date: string;
  festival_date: string;
  marquee: string;
  free_ship: string;
  contact_email: string;
  contact_line: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  collection_logo: string;
};

export type SiteContent = {
  settings: SiteSettings;
  slides: Card[];
  tiles: Card[];
  pages: { title: string; slug: string }[];
};

export type Page = { slug: string; title: string; content: string };

export type PaymentMethod = "promptpay" | "card" | "mock";

/** Per store. Fee = first + additional × (items − 1); free when subtotal ≥ freeOver (0 = never). */
export type ShippingRules = { first: number; additional: number; freeOver: number };

/** Public store + company info a storefront may show. Never contains secrets. */
export type StoreConfig = {
  store: { id: string; name: string; url: string; currency: string };
  company: {
    id: string; name: string; legalName: string; taxId: string; branch: string;
    address: string; phone: string; email: string; logo: string;
  };
  payments: { methods: PaymentMethod[]; omisePublicKey: string | null; testMode: boolean };
  shipping: ShippingRules;
  auth: { keycloak: boolean; mock?: boolean };
};

export type Address = {
  name: string; phone: string; line1: string; line2?: string;
  district?: string; city: string; province: string; postcode: string; country?: string;
};

export type CheckoutRequest = {
  items: { productId: number; size?: string; qty: number }[];
  customer: { name: string; email: string; phone: string };
  shipping: Address;
  note?: string;
  payment: { method: PaymentMethod; token?: string };
  coupon?: string;     // discount code (WooCommerce coupon)
  returnUrl: string; // where the customer lands after a card 3-D Secure step (gets ?order=&key=)
};

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "expired";

export type PaymentAction =
  | { type: "qr"; image: string; expiresAt?: string }
  | { type: "redirect"; url: string }
  | { type: "none" };

export type OrderView = {
  id: string;          // platform order number, e.g. PP-000012
  key: string;         // secret key for guest lookup
  store: string;
  status: OrderStatus;
  total: number;       // incl. shipping
  shipping: number;    // shipping fee charged
  discount?: number;   // coupon discount
  coupon?: string;
  currency: string;
  items: { name: string; size?: string; qty: number; price: number; image?: string }[];
  customer: { name: string; email: string; phone: string };
  payment: { method: PaymentMethod; action: PaymentAction };
  createdAt: string;
};

export type ApiError = { error: string; message: string };

/* ---------- collection partners (artists) ---------- */
export type PartnerStatus = "none" | "pending" | "approved" | "rejected" | "suspended";
export type PartnerMe = { status: PartnerStatus; artistName?: string; collections?: string[]; royaltyPct?: number; appliedAt?: string };
export type PartnerApplication = { artistName: string; phone?: string; links?: string; message?: string; requestedPct?: number };
export type PartnerSales = {
  artistName: string; royaltyPct: number; collections: { slug: string; name: string }[];
  from: string; to: string;
  totals: { orders: number; units: number; sales: number; royalty: number };
  byProduct: { productId: number; name: string; image: string; collection: string; units: number; sales: number }[];
  bySize: { size: string; units: number }[];
  byDay: { date: string; units: number; sales: number }[];
  statement: { month: string; units: number; sales: number; royalty: number; status: "paid" | "unpaid" | "open"; payoutId?: string; paidAt?: string }[];
  payouts: { id: string; from: string; to: string; amount: number; paidAt: string; reference: string; hasProof: boolean }[];
  payoutSummary: { paid: number; unpaid: number; minPayout: number; payoutDay: number; nextPayoutDate: string };
};

export type CouponCheck = { code: string; discount: number; freeShipping: boolean; subtotal: number; shipping: number; total: number };
