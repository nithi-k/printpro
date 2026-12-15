import { companies } from "./modules/companies.ts";
import { config } from "./core/config.ts";
import { stores } from "./modules/stores.ts";

/**
 * First start on a fresh database: create the CBG company (test mode) and the PrintPro store
 * pointing at the local WordPress, then ask WordPress for an API login. Safe to run every start.
 */
export async function bootstrap() {
  const wp = process.env.WP_URL;
  if (!companies.list().length) {
    companies.save({
      id: "cbg", name: "Chaiyaboon Brothers Group", legalName: "", taxId: "", branch: "สำนักงานใหญ่",
      email: "support@printpromerch.com", paymentMethods: config.production ? ["promptpay", "card"] : ["promptpay", "card", "mock"], testMode: !config.production,
    });
    console.log("[bootstrap] created company: cbg (test mode)");
  }
  if (!stores.list().length && wp) {
    stores.save({ id: "printpro", name: "PrintPro Merch", url: process.env.SHOP_URL || "http://localhost:3000", companyId: "cbg", backendType: "woocommerce", backendUrl: wp, orderPrefix: "PP",
      shipping: { first: 50, additional: 10, freeOver: 1500 } });
    console.log("[bootstrap] created store: printpro →", wp);
  }
  void connectLocalWordPress();
}

/** Fetch an application password from the local WordPress for stores that don't have one yet. */
async function connectLocalWordPress(attempt = 0): Promise<void> {
  const secret = process.env.WP_PLATFORM_SECRET;
  const wp = (process.env.WP_URL ?? "").replace(/\/$/, "");
  if (!secret || !wp) return;
  try {
    const pending = [];
    for (const s of stores.list().filter((x) => x.backendUrl === wp)) {
      if (!s.backendUser) { pending.push(s); continue; }
      // Saved login no longer accepted (e.g. WordPress was reset) → get a new one.
      const r = await fetch(`${wp}/wp-json/wc/v3/orders?per_page=1&_fields=id`, {
        headers: { authorization: "Basic " + Buffer.from(`${s.backendUser}:${s.backendSecret}`).toString("base64") },
        signal: AbortSignal.timeout(20_000),
      });
      if (r.status === 401 || r.status === 403) pending.push(s);
      else if (!r.ok) throw new Error(`WordPress ${r.status}`);
    }
    if (!pending.length) {
      console.log(`[bootstrap] WordPress connected (${wp})`);
      return;
    }
    const res = await fetch(`${wp}/wp-json/printpro/v1/platform-credentials`, { method: "POST", headers: { "x-platform-secret": secret }, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`WordPress ${res.status}: ${(await res.text()).slice(0, 160)}`);
    const { user, password } = (await res.json()) as { user: string; password: string };
    for (const s of pending) stores.save({ ...s, backendUser: user, backendSecret: password });
    console.log(`[bootstrap] connected ${pending.map((s) => s.id).join(", ")} to WordPress as ${user}`);
  } catch (e) {
    if (attempt === 0 || attempt % 6 === 0) console.log(`[bootstrap] waiting for WordPress at ${wp} … (${(e as Error).message})`);
    if (attempt < 120) setTimeout(() => void connectLocalWordPress(attempt + 1), 5000);
  }
}
