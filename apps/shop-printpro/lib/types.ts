// Domain types come from the shared SDK (same contract for all 5 stores).
export type {
  Product, Collection, Card, SiteSettings, Page, StoreConfig, OrderView, PaymentMethod, CheckoutRequest, Address,
  PartnerMe, PartnerSales, PartnerApplication, CouponCheck,
} from "@cbg/commerce-sdk";
import type { Card, SiteSettings } from "@cbg/commerce-sdk";

export type Site = {
  settings: SiteSettings;
  slides: Card[];
  tiles: Card[];
  pages: { title: string; slug: string }[];
  checkoutUrl: string | null; // null = Commerce API not connected (demo mode)
};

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
