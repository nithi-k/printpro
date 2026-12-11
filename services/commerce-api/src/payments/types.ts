import type { PaymentAction, PaymentMethod } from "../../../../packages/commerce-sdk/src/types.ts";

export type ChargeStatus = "pending" | "paid" | "failed" | "expired";
export type ChargeResult = { ref: string; status: ChargeStatus; action: PaymentAction; failureMessage?: string };

/** A payment gateway. Omise today; add 2C2P / GB Prime Pay / Stripe by implementing this. */
export interface PaymentProvider {
  readonly name: string;
  createCharge(input: {
    method: PaymentMethod; amount: number; currency: string; orderId: string;
    description: string; token?: string; returnUrl: string; email: string;
  }): Promise<ChargeResult>;
  getCharge(ref: string): Promise<ChargeResult>;
}
