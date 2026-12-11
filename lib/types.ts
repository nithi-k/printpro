export type Product = {
  id: number;            // WooCommerce product ID (0 = demo data)
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  images: string[];
  badge?: string;        // from product tags: New / Best Seller / Limited …
  sizes: string[];
  fit?: string;
  band?: string;         // artist slug
  bandName?: string;
  details: string;       // short description (HTML)
  description?: string;  // full description (HTML)
  collection: string;    // product category slug
  inStock: boolean;
};

export type Collection = {
  slug: string;
  name: string;
  description: string;
  image?: string;
};

export type Card = {
  id: number | string;
  title: string;
  image: string | null;
  link: string;
  wordmark: boolean;
  position?: string;
};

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

export type Site = {
  settings: SiteSettings;
  slides: Card[];
  tiles: Card[];
  pages: { title: string; slug: string }[];
  checkoutUrl: string | null; // null = no WooCommerce connected (demo mode)
};

export type Page = { slug: string; title: string; content: string };

export type CartLine = {
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  fit?: string;
  size: string;
  qty: number;
};
