import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.ts";

// SQLite file — swap for Postgres later by replacing this module and the repos.
fs.mkdirSync(config.dataDir, { recursive: true });
export const db = new DatabaseSync(path.join(config.dataDir, "commerce.db"));
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

const migrations: string[] = [
  `CREATE TABLE companies (
     id TEXT PRIMARY KEY, name TEXT NOT NULL, legal_name TEXT NOT NULL DEFAULT '', tax_id TEXT NOT NULL DEFAULT '',
     branch TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '',
     email TEXT NOT NULL DEFAULT '', logo TEXT NOT NULL DEFAULT '',
     omise_public_key TEXT NOT NULL DEFAULT '', omise_secret_key TEXT NOT NULL DEFAULT '',
     payment_methods TEXT NOT NULL DEFAULT '["mock"]', test_mode INTEGER NOT NULL DEFAULT 1,
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE stores (
     id TEXT PRIMARY KEY, name TEXT NOT NULL, url TEXT NOT NULL DEFAULT '', company_id TEXT NOT NULL REFERENCES companies(id),
     backend_type TEXT NOT NULL DEFAULT 'woocommerce', backend_url TEXT NOT NULL DEFAULT '',
     backend_user TEXT NOT NULL DEFAULT '', backend_secret TEXT NOT NULL DEFAULT '',
     currency TEXT NOT NULL DEFAULT 'THB', order_prefix TEXT NOT NULL DEFAULT '',
     erp_type TEXT NOT NULL DEFAULT 'none', erp_url TEXT NOT NULL DEFAULT '', erp_secret TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE orders (
     id TEXT PRIMARY KEY, store_id TEXT NOT NULL REFERENCES stores(id), key TEXT NOT NULL,
     backend_order_id TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, total REAL NOT NULL, currency TEXT NOT NULL,
     items TEXT NOT NULL, customer_name TEXT NOT NULL, customer_email TEXT NOT NULL, customer_phone TEXT NOT NULL DEFAULT '',
     customer_sub TEXT NOT NULL DEFAULT '', shipping TEXT NOT NULL DEFAULT '{}',
     payment_method TEXT NOT NULL, payment_provider TEXT NOT NULL, payment_ref TEXT NOT NULL DEFAULT '',
     payment_action TEXT NOT NULL DEFAULT '{"type":"none"}', erp_status TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE INDEX orders_store ON orders(store_id, created_at);
   CREATE INDEX orders_customer ON orders(customer_sub, customer_email);
   CREATE INDEX orders_payment ON orders(payment_ref);
   CREATE TABLE counters (store_id TEXT PRIMARY KEY, seq INTEGER NOT NULL);`,
  // 2: remember when the store backend missed a status update, so it can be retried
  `ALTER TABLE orders ADD COLUMN backend_pending TEXT NOT NULL DEFAULT '';`,
  // 3: shipping fee per store, and the fee charged on each order
  `ALTER TABLE stores ADD COLUMN shipping_first REAL NOT NULL DEFAULT 0;
   ALTER TABLE stores ADD COLUMN shipping_additional REAL NOT NULL DEFAULT 0;
   ALTER TABLE stores ADD COLUMN free_shipping_over REAL NOT NULL DEFAULT 0;
   ALTER TABLE orders ADD COLUMN shipping_fee REAL NOT NULL DEFAULT 0;`,
  // 4: collection partners (artists) — see their own collections' sales
  `CREATE TABLE partners (
     id TEXT PRIMARY KEY, store_id TEXT NOT NULL REFERENCES stores(id), sub TEXT NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL DEFAULT '',
     artist_name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', links TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'pending', collections TEXT NOT NULL DEFAULT '[]', royalty_pct REAL NOT NULL DEFAULT 0,
     admin_note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(store_id, sub));`,
  // 5: royalty the artist asked for; royalty payouts with proof of payment
  `ALTER TABLE partners ADD COLUMN requested_pct REAL NOT NULL DEFAULT 0;
   CREATE TABLE partner_payouts (
     id TEXT PRIMARY KEY, partner_id TEXT NOT NULL REFERENCES partners(id), period_from TEXT NOT NULL, period_to TEXT NOT NULL,
     amount REAL NOT NULL, paid_at TEXT NOT NULL, reference TEXT NOT NULL DEFAULT '', proof_file TEXT NOT NULL DEFAULT '',
     proof_type TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
   CREATE INDEX partner_payouts_partner ON partner_payouts(partner_id);`,
  // 6: discount coupons (managed in WooCommerce) applied at checkout
  `ALTER TABLE orders ADD COLUMN coupon TEXT NOT NULL DEFAULT '';
   ALTER TABLE orders ADD COLUMN discount REAL NOT NULL DEFAULT 0;`,
];

db.exec("CREATE TABLE IF NOT EXISTS _migrations (version INTEGER PRIMARY KEY)");
const done = (db.prepare("SELECT MAX(version) AS v FROM _migrations").get() as { v: number | null }).v ?? 0;
migrations.forEach((sql, i) => {
  if (i + 1 <= done) return;
  db.exec("BEGIN");
  db.exec(sql);
  db.prepare("INSERT INTO _migrations (version) VALUES (?)").run(i + 1);
  db.exec("COMMIT");
});

export const now = () => new Date().toISOString();
