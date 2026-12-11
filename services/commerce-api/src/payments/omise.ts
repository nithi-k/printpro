import { HttpError } from "../core/http.ts";
import type { ChargeResult, ChargeStatus, PaymentProvider } from "./types.ts";

/**
 * Omise (Opn Payments) — https://docs.opn.ooo
 * PromptPay: create a charge with source[type]=promptpay → show the QR image.
 * Card: the browser tokenizes with Omise.js (public key) → charge the token; 3-D Secure returns authorize_uri.
 */
type OmiseCharge = {
  id: string; status: "pending" | "successful" | "failed" | "expired" | "reversed";
  paid: boolean; authorize_uri: string | null; expires_at: string | null; failure_message: string | null;
  source: { scannable_code?: { image?: { download_uri: string } } } | null;
};

export function omiseProvider(secretKey: string): PaymentProvider {
  if (!secretKey) throw new HttpError(500, "payment_not_configured", "Omise secret key is not set for this company");
  const auth = "Basic " + Buffer.from(`${secretKey}:`).toString("base64");

  async function call(method: string, path: string, form?: Record<string, string>): Promise<OmiseCharge> {
    const res = await fetch(`https://api.omise.co${path}`, {
      method,
      headers: { authorization: auth, ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}) },
      body: form ? new URLSearchParams(form) : undefined,
      signal: AbortSignal.timeout(30_000),
    });
    const data = (await res.json()) as OmiseCharge & { object?: string; message?: string };
    if (data.object === "error") throw new HttpError(402, "payment_error", `Omise: ${data.message}`);
    return data;
  }

  const toResult = (c: OmiseCharge): ChargeResult => {
    const status: ChargeStatus = c.status === "successful" || c.paid ? "paid" : c.status === "expired" ? "expired" : c.status === "pending" ? "pending" : "failed";
    const qr = c.source?.scannable_code?.image?.download_uri;
    return {
      ref: c.id, status, failureMessage: c.failure_message ?? undefined,
      action: status !== "pending" ? { type: "none" }
        : qr ? { type: "qr", image: qr, expiresAt: c.expires_at ?? undefined }
        : c.authorize_uri ? { type: "redirect", url: c.authorize_uri }
        : { type: "none" },
    };
  };

  return {
    name: "omise",
    async createCharge(i) {
      const form: Record<string, string> = {
        amount: String(Math.round(i.amount * 100)), // satang
        currency: i.currency.toLowerCase(),
        description: i.description,
        "metadata[order_id]": i.orderId,
        return_uri: i.returnUrl,
      };
      if (i.method === "promptpay") form["source[type]"] = "promptpay";
      else if (i.method === "card") {
        if (!i.token) throw new HttpError(400, "card_token_required", "Card token missing");
        form.card = i.token;
      } else throw new HttpError(400, "bad_method", `Omise does not handle ${i.method}`);
      return toResult(await call("POST", "/charges", form));
    },
    async getCharge(ref) {
      return toResult(await call("GET", `/charges/${encodeURIComponent(ref)}`));
    },
  };
}
