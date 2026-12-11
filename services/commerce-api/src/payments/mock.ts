import type { PaymentProvider } from "./types.ts";

/**
 * Test-only payment: no real money. PromptPay shows a fake QR; mark it paid from the
 * platform admin or POST /v1/dev/mock-pay/:ref. Never enable "mock" on a live company.
 */
const paid = new Set<string>();
export const mockMarkPaid = (ref: string) => paid.add(ref);

const qrSvg = (text: string) =>
  "data:image/svg+xml;base64," + Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#fff"/>` +
    Array.from({ length: 144 }, (_, i) => ((text.charCodeAt(i % text.length) * (i + 7)) % 3 === 0 ? `<rect x="${(i % 12) * 20}" y="${Math.floor(i / 12) * 20}" width="20" height="20"/>` : "")).join("") +
    `<rect x="70" y="100" width="100" height="40" fill="#fff"/><text x="120" y="126" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#7c3aed">TEST QR</text></svg>`
  ).toString("base64");

export const mockProvider: PaymentProvider = {
  name: "mock",
  async createCharge(i) {
    const ref = `mock_${i.orderId}_${Date.now().toString(36)}`;
    if (i.method === "promptpay") return { ref, status: "pending", action: { type: "qr", image: qrSvg(ref), expiresAt: new Date(Date.now() + 15 * 60_000).toISOString() } };
    paid.add(ref); // card / mock: succeed straight away
    return { ref, status: "paid", action: { type: "none" } };
  },
  async getCharge(ref) {
    return { ref, status: paid.has(ref) ? "paid" : "pending", action: { type: "none" } };
  },
};
