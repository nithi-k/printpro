import crypto from "node:crypto";
import type { Store } from "../modules/stores.ts";

/**
 * ERP connection point. When an order is paid the platform calls the store's connector.
 * "none" = do nothing (default). "webhook" = POST the order JSON to a URL, signed with
 * HMAC-SHA256 in header x-cbg-signature. Plug the in-house ERP in here later (or write a
 * dedicated connector that implements ErpConnector).
 */
export type ErpOrder = {
  event: "order.paid";
  store: string; company: string; orderId: string; backendOrderId: string;
  total: number; currency: string; paidAt: string; paymentRef: string;
  customer: { name: string; email: string; phone: string };
  shipping: unknown;
  items: { productId: number; sku?: string; name: string; size?: string; qty: number; price: number }[];
};

export interface ErpConnector {
  send(order: ErpOrder): Promise<{ ok: boolean; message: string }>;
}

export function erpFor(store: Store): ErpConnector {
  if (store.erpType === "webhook" && store.erpUrl) {
    return {
      async send(order) {
        const body = JSON.stringify(order);
        const sig = crypto.createHmac("sha256", store.erpSecret || "").update(body).digest("hex");
        try {
          const res = await fetch(store.erpUrl, { method: "POST", headers: { "content-type": "application/json", "x-cbg-signature": sig }, body });
          return { ok: res.ok, message: `ERP ${res.status}` };
        } catch (e) {
          return { ok: false, message: (e as Error).message };
        }
      },
    };
  }
  return { async send() { return { ok: true, message: "no ERP configured" }; } };
}
