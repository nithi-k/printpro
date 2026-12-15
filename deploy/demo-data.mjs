// Demo sales data for presentations. Runs INSIDE the api container:
//   seed : sudo docker exec -i printpro-api-1 node - seed <partner-email> <royalty%> <collection> < deploy/demo-data.mjs
//   clear: sudo docker exec -i printpro-api-1 node - clear < deploy/demo-data.mjs
// Every demo order has an id starting with "DEMO-" and a @example.com customer, so "clear" removes exactly them.
// Remove before real sales start (pre-order opens 25 Dec 2026).
import { DatabaseSync } from "node:sqlite";

const [cmd, partnerEmail, royaltyArg, collection = "rock-alarm-2026"] = process.argv.slice(2);
const db = new DatabaseSync(process.env.COMMERCE_DB ?? "/data/commerce.db");
const STORE = "printpro";

if (cmd === "clear") {
  const n = db.prepare("DELETE FROM orders WHERE id LIKE 'DEMO-%' AND customer_email LIKE '%@example.com'").run().changes;
  console.log(`[demo] removed ${n} demo orders`);
  process.exit(0);
}
if (cmd !== "seed") { console.log("usage: seed <partner-email> <royalty%> <collection> | clear"); process.exit(1); }

// Real products of the collection, from the running API (names, images, prices match the shop)
const res = await fetch(`http://localhost:4000/v1/stores/${STORE}/products?collection=${collection}`);
const products = await res.json();
if (!Array.isArray(products) || !products.length) { console.log(`[demo] no products in ${collection}`); process.exit(1); }

// Deterministic randomness so a re-seed looks the same
let s = 20261215;
const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (pairs) => { let r = rnd() * pairs.reduce((a, [, w]) => a + w, 0); for (const [v, w] of pairs) if ((r -= w) <= 0) return v; return pairs[0][0]; };

const popularity = products.map((p, i) => [p, 1 + (products.length - i) * 0.6 + (i === 1 ? 4 : 0)]); // a clear best seller
const SIZES = [["S", 12], ["M", 28], ["L", 30], ["XL", 18], ["2XL", 8], ["3XL", 4]];
const NAMES = ["Somchai", "Nok", "Ploy", "Beam", "Mint", "Tonkla", "Fah", "Boss", "Pim", "Arm", "Joy", "Bank", "Earth", "Namtan", "Tee", "Gun"];
const CITIES = ["กรุงเทพมหานคร", "นนทบุรี", "ปทุมธานี", "เชียงใหม่", "ขอนแก่น", "ชลบุรี", "ภูเก็ต", "นครราชสีมา"];

db.prepare("DELETE FROM orders WHERE id LIKE 'DEMO-%' AND customer_email LIKE '%@example.com'").run();
const ins = db.prepare(`INSERT INTO orders (id, store_id, key, status, total, currency, items, customer_name, customer_email, customer_phone,
  shipping, payment_method, payment_provider, payment_ref, created_at, updated_at, shipping_fee)
  VALUES (?, ?, ?, ?, ?, 'THB', ?, ?, ?, '', ?, ?, 'demo', '', ?, ?, ?)`);

const DAYS = 45, now = Date.now();
let n = 0, paid = 0, units = 0, sales = 0;
for (let d = DAYS; d >= 0; d--) {
  const day = new Date(now - d * 86400e3);
  const weekend = [0, 6].includes(day.getUTCDay());
  const ramp = 1 + (DAYS - d) / 12;                                 // interest builds toward the festival
  const spike = d === 30 || d === 29 ? 6 : d === 10 ? 4 : 0;       // announcement + line-up drop
  const count = Math.round((1.5 * ramp + (weekend ? 2 : 0) + spike) * (0.7 + rnd() * 0.6));
  for (let k = 0; k < count; k++) {
    const lines = Array.from({ length: rnd() < 0.78 ? 1 : 2 }, () => {
      const p = pick(popularity);
      return { productId: p.id, name: p.name, size: pick(SIZES), qty: rnd() < 0.85 ? 1 : 2, price: p.price, image: p.image, collection };
    });
    const items = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const fee = items >= 2000 ? 0 : 50;
    const status = pick([["paid", 90], ["pending", 6], ["cancelled", 4]]);
    const at = new Date(day.getTime() - day.getUTCHours() * 3600e3 + (2 + rnd() * 15) * 3600e3).toISOString(); // 09:00–24:00 BKK
    if (Date.parse(at) > now) continue;
    n++;
    const id = `DEMO-${String(n).padStart(4, "0")}`;
    const name = `${pick(NAMES.map((x) => [x, 1]))} (DEMO)`;
    ins.run(id, STORE, "demo", status, items + fee, JSON.stringify(lines), name, `demo+${n}@example.com`,
      JSON.stringify({ address: "DEMO", province: pick(CITIES.map((c) => [c, 1])), postcode: "10000" }),
      pick([["promptpay", 6], ["card", 4]]), at, at, fee);
    if (status === "paid") { paid++; for (const l of lines) { units += l.qty; sales += l.price * l.qty; } }
  }
}
console.log(`[demo] ${n} demo orders (${paid} paid · ${units} pcs · ฿${sales.toLocaleString()} item sales) over ${DAYS} days in ${collection}`);

if (partnerEmail) {
  const r = db.prepare(`UPDATE partners SET status='approved', collections=?, royalty_pct=?, updated_at=? WHERE store_id=? AND lower(email)=lower(?)`)
    .run(JSON.stringify([collection]), Number(royaltyArg ?? 0), new Date().toISOString(), STORE, partnerEmail);
  console.log(r.changes ? `[demo] partner ${partnerEmail}: approved · ${collection} · ${royaltyArg}%` : `[demo] partner ${partnerEmail} not found`);
}
