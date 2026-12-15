// Sends the "order paid" emails for a throw-away test order, then deletes it. Runs INSIDE the api container:
//   sudo docker exec -i -w /app/services/commerce-api printpro-api-1 node --experimental-strip-types - <customer-email> <collection> < deploy/test-order-email.mjs
const [email = "support@printpromerch.com", collection = "rock-alarm-2026"] = process.argv.slice(2);
const { db, now } = await import("/app/services/commerce-api/src/core/db.ts");
const { notifyOrderPaid } = await import("/app/services/commerce-api/src/modules/notify.ts");
const p = (await (await fetch(`http://localhost:4000/v1/stores/printpro/products?collection=${collection}`)).json())[0];
const id = "TEST-" + Date.now().toString(36).toUpperCase(), t = now();
db.prepare(`INSERT INTO orders (id, store_id, key, status, total, currency, items, customer_name, customer_email, customer_phone, shipping, payment_method, payment_provider, created_at, updated_at, shipping_fee)
  VALUES (?, 'printpro', 'test', 'paid', ?, 'THB', ?, 'ลูกค้าทดสอบ (TEST)', ?, '081-234-5678', ?, 'promptpay', 'test', ?, ?, 50)`)
  .run(id, p.price + 50, JSON.stringify([{ productId: p.id, name: p.name, size: "L", qty: 1, price: p.price, image: p.image, collection }]), email,
    JSON.stringify({ name: "ลูกค้าทดสอบ", line1: "99/1 ถนนทดสอบ", district: "ลาดยาว", city: "จตุจักร", province: "กรุงเทพมหานคร", postcode: "10900" }), t, t);
try { await notifyOrderPaid(id); console.log(`[test] emails sent for ${id}`); }
finally { db.prepare("DELETE FROM orders WHERE id = ?").run(id); console.log(`[test] ${id} deleted`); }
