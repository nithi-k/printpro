import { config } from "../core/config.ts";
import { db, now } from "../core/db.ts";
import { decrypt, encrypt } from "../core/crypto.ts";
import { HttpError } from "../core/http.ts";
import type { PaymentMethod } from "../../../../packages/commerce-sdk/src/types.ts";

/**
 * Company = legal entity: name, tax ID, address, and its payment gateway (Omise keys).
 * Set once here; every store that belongs to the company uses it.
 */
export type Company = {
  id: string; name: string; legalName: string; taxId: string; branch: string; address: string;
  phone: string; email: string; logo: string;
  omisePublicKey: string; omiseSecretKey: string; // secret decrypted in memory only
  paymentMethods: PaymentMethod[]; testMode: boolean;
  createdAt: string; updatedAt: string;
};

type Row = Record<string, string | number>;

const fromRow = (r: Row): Company => ({
  id: String(r.id), name: String(r.name), legalName: String(r.legal_name), taxId: String(r.tax_id),
  branch: String(r.branch), address: String(r.address), phone: String(r.phone), email: String(r.email), logo: String(r.logo),
  omisePublicKey: String(r.omise_public_key), omiseSecretKey: decrypt(String(r.omise_secret_key)),
  paymentMethods: JSON.parse(String(r.payment_methods)), testMode: Boolean(r.test_mode),
  createdAt: String(r.created_at), updatedAt: String(r.updated_at),
});

export const companies = {
  list(): Company[] {
    return (db.prepare("SELECT * FROM companies ORDER BY name").all() as Row[]).map(fromRow);
  },
  get(id: string): Company | null {
    const r = db.prepare("SELECT * FROM companies WHERE id = ?").get(id) as Row | undefined;
    return r ? fromRow(r) : null;
  },
  require(id: string): Company {
    const c = this.get(id);
    if (!c) throw new HttpError(404, "company_not_found", `Company ${id} not found`);
    return c;
  },
  /** Upsert. An empty omiseSecretKey keeps the saved one (secrets are write-only in the admin). */
  save(input: Partial<Company> & { id: string; name: string }): Company {
    const prev = this.get(input.id);
    const c = { ...prev, ...input } as Company;
    const secret = input.omiseSecretKey ? input.omiseSecretKey : prev?.omiseSecretKey ?? "";
    const methods = (c.paymentMethods ?? ["mock"]).filter((m) => ["promptpay", "card", "mock"].includes(m) && !(config.production && m === "mock"));
    const t = now();
    db.prepare(`INSERT INTO companies (id, name, legal_name, tax_id, branch, address, phone, email, logo, omise_public_key, omise_secret_key, payment_methods, test_mode, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, legal_name=excluded.legal_name, tax_id=excluded.tax_id, branch=excluded.branch,
        address=excluded.address, phone=excluded.phone, email=excluded.email, logo=excluded.logo, omise_public_key=excluded.omise_public_key,
        omise_secret_key=excluded.omise_secret_key, payment_methods=excluded.payment_methods, test_mode=excluded.test_mode, updated_at=excluded.updated_at`)
      .run(c.id, c.name, c.legalName ?? "", c.taxId ?? "", c.branch ?? "", c.address ?? "", c.phone ?? "", c.email ?? "", c.logo ?? "",
        c.omisePublicKey ?? "", encrypt(secret), JSON.stringify(methods), c.testMode === false ? 0 : 1, prev?.createdAt ?? t, t);
    return this.require(c.id);
  },
};
