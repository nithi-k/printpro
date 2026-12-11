import type { PaymentMethod } from "../../../../packages/commerce-sdk/src/types.ts";
import type { Company } from "../modules/companies.ts";
import { HttpError } from "../core/http.ts";
import { mockProvider } from "./mock.ts";
import { omiseProvider } from "./omise.ts";
import type { PaymentProvider } from "./types.ts";

export type { PaymentProvider, ChargeResult } from "./types.ts";

/** The company decides the gateway — stores never hold payment keys. */
export function providerFor(company: Company, method: PaymentMethod): PaymentProvider {
  if (!company.paymentMethods.includes(method)) throw new HttpError(400, "method_disabled", `Payment method "${method}" is not enabled`);
  // Test mode without Omise keys → simulate PromptPay/card so the whole flow works locally.
  if (method === "mock" || (company.testMode && !company.omiseSecretKey)) return mockProvider;
  return omiseProvider(company.omiseSecretKey);
}

export function providerByName(company: Company, name: string): PaymentProvider {
  return name === "mock" ? mockProvider : omiseProvider(company.omiseSecretKey);
}

export const METHOD_LABEL: Record<PaymentMethod, string> = { promptpay: "PromptPay", card: "Credit / debit card", mock: "Test payment" };
