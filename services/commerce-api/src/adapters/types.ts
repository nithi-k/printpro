import type { Address, Collection, Product } from "../../../../packages/commerce-sdk/src/types.ts";

/**
 * A store backend: where products, content and orders live.
 * WooCommerce today; another system (or the in-house ERP) can be added by implementing this.
 */
export interface Backend {
  readonly type: string;
  products(collection?: string): Promise<Product[]>;
  product(slug: string): Promise<Product | null>;
  productById(id: number): Promise<(Product & { variations: { id: number; size: string }[] }) | null>;
  collections(): Promise<Collection[]>;
  /** Raw response for an uploaded image path (e.g. "2026/12/tee.jpg"). */
  media(path: string): Promise<Response>;
  createOrder(input: BackendOrderInput): Promise<{ backendOrderId: string; total: number; currency: string; discount: number }>;
  /** A discount coupon by code (managed in the store back office), or null if it doesn't exist. */
  coupon(code: string): Promise<Coupon | null>;
  setOrderStatus(backendOrderId: string, status: "paid" | "failed" | "cancelled", ref?: string): Promise<void>;
  test(): Promise<{ ok: boolean; message: string }>;
  /** Forget cached catalog/content (called after edits in the back office). */
  clearCache(): void;
}

export type BackendOrderInput = {
  platformOrderId: string;
  lines: { productId: number; variationId?: number; qty: number }[];
  customer: { name: string; email: string; phone: string };
  shipping: Address;
  note?: string;
  paymentTitle: string;
  shippingFee: number;
  coupon?: string;
};

export type Coupon = {
  code: string; type: "percent" | "fixed_cart" | "fixed_product"; amount: number; freeShipping: boolean;
  expires: string | null; usageLimit: number | null; usageCount: number; minSpend: number; maxSpend: number;
  productIds: number[]; excludedProductIds: number[]; collections: string[]; excludedCollections: string[]; emails: string[];
};
