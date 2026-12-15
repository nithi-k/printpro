import crypto from "node:crypto";
import { route, html, redirect, readForm, HttpError, type Req, type Res } from "../core/http.ts";
import { config, keycloakEnabled } from "../core/config.ts";
import { mask, safeEqual, sign, unsign } from "../core/crypto.ts";
import { adminExchangeCode, adminLoginUrl } from "../core/auth.ts";
import { companies, type Company } from "../modules/companies.ts";
import { stores, storeContext, type Store } from "../modules/stores.ts";
import { listOrders, refreshOrder } from "../modules/orders.ts";
import { partners, payouts, statement, MIN_PAYOUT, PAYOUT_DAY, type PartnerStatus } from "../modules/partners.ts";
import { mockMarkPaid } from "../payments/mock.ts";
import type { PaymentMethod } from "../../../../packages/commerce-sdk/src/types.ts";

/**
 * Platform admin (/admin): companies (legal info + payment gateway), stores (website → company →
 * backend), and orders across every store. Login via Keycloak role, or a local password in dev.
 */
const COOKIE = "cbg_admin";
const TTL = 8 * 3600_000;

type Session = { user: string; exp: number; csrf: string };
function session(req: Req): Session | null {
  const raw = unsign(req.cookies[COOKIE]);
  if (!raw) return null;
  try {
    const s = JSON.parse(Buffer.from(raw, "base64url").toString()) as Session;
    return s.exp > Date.now() ? s : null;
  } catch { return null; }
}
function startSession(res: Res, user: string) {
  const s: Session = { user, exp: Date.now() + TTL, csrf: crypto.randomBytes(16).toString("base64url") };
  const secure = config.publicUrl.startsWith("https") ? "; Secure" : "";
  redirect(res, "/admin", { "set-cookie": `${COOKIE}=${sign(Buffer.from(JSON.stringify(s)).toString("base64url"))}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=${TTL / 1000}${secure}` });
}
function guard(req: Req, res: Res): Session | null {
  const s = session(req);
  if (!s) { redirect(res, "/admin/login"); return null; }
  return s;
}
async function guardPost(req: Req, res: Res, limit?: number): Promise<{ s: Session; f: Record<string, string> } | null> {
  const s = guard(req, res);
  if (!s) return null;
  const f = await readForm(req, limit);
  if (!safeEqual(f._csrf ?? "", s.csrf)) throw new HttpError(403, "csrf", "Form expired — reload the page and try again");
  return { s, f };
}

const e = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const thb = (n: number) => "฿" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const CSS = `
:root{--bg:#0b0b0f;--panel:#14141b;--line:#262633;--text:#ececf1;--mute:#8b8b9a;--p:#8b5cf6;--p2:#a78bfa;--ok:#22c55e;--bad:#ef4444;--warn:#f59e0b}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 system-ui,-apple-system,"Noto Sans Thai",sans-serif}
a{color:var(--p2);text-decoration:none}a:hover{text-decoration:underline}
.top{display:flex;align-items:center;gap:24px;padding:14px 28px;border-bottom:1px solid var(--line);background:#0e0e14}
.brand{font-weight:800;letter-spacing:.08em}.brand b{color:var(--p)}
.top nav{display:flex;gap:18px}.top nav a{color:var(--mute)}.top nav a.on{color:var(--text)}
.top .me{margin-left:auto;color:var(--mute);font-size:12px}
main{max-width:1180px;margin:0 auto;padding:28px}
h1{font-size:22px;margin:0 0 4px}.sub{color:var(--mute);margin:0 0 22px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:20px;margin-bottom:18px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--mute);font-weight:500;font-size:12px;text-transform:uppercase;letter-spacing:.05em}
.pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;border:1px solid var(--line)}
.paid,.approved{color:var(--ok);border-color:#14532d}.rejected,.suspended{color:var(--bad);border-color:#7f1d1d}.pending{color:var(--warn);border-color:#78350f}.failed,.expired,.cancelled{color:var(--bad);border-color:#7f1d1d}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
label{display:block;font-size:12px;color:var(--mute);margin-bottom:4px}
input,select,textarea{width:100%;padding:9px 11px;background:#0b0b0f;border:1px solid var(--line);border-radius:8px;color:var(--text);font:inherit}
input:focus,select:focus,textarea:focus{outline:2px solid var(--p);border-color:transparent}
.hint{font-size:12px;color:var(--mute);margin-top:4px}
.btn{display:inline-block;background:var(--p);color:#fff;border:0;border-radius:8px;padding:9px 16px;font:inherit;font-weight:600;cursor:pointer}
.btn.ghost{background:transparent;border:1px solid var(--line);color:var(--text)}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.right{margin-left:auto}
.checks{display:flex;gap:16px}.checks label{display:flex;gap:6px;align-items:center;color:var(--text);font-size:14px}.checks input{width:auto}
.flash{padding:10px 14px;border-radius:8px;margin-bottom:16px;border:1px solid}.flash.ok{border-color:#14532d;color:var(--ok)}.flash.bad{border-color:#7f1d1d;color:var(--bad)}
.stat{font-size:26px;font-weight:700}.muted{color:var(--mute)}
h2{font-size:15px;margin:0 0 14px}code{background:#0b0b0f;padding:1px 6px;border-radius:5px;font-size:12px}
.login{max-width:360px;margin:12vh auto}`;

function page(title: string, body: string, s: Session | null, active = "") {
  const nav = s
    ? `<nav>${[["/admin", "Orders", "orders"], ["/admin/companies", "Companies", "companies"], ["/admin/stores", "Stores", "stores"], ["/admin/partners", "Partners", "partners"]]
        .map(([h, l, k]) => `<a href="${h}" class="${active === k ? "on" : ""}">${l}</a>`).join("")}</nav>
       <span class="me">${e(s.user)} · <a href="/admin/logout">Log out</a></span>`
    : "";
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)} · CBG Commerce</title><style>${CSS}</style></head><body>
<div class="top"><div class="brand">CBG <b>COMMERCE</b></div>${nav}</div><main>${body}</main></body></html>`;
}

const flash = (req: Req) => {
  const ok = req.query.get("ok"), bad = req.query.get("err");
  return ok ? `<div class="flash ok">${e(ok)}</div>` : bad ? `<div class="flash bad">${e(bad)}</div>` : "";
};
const field = (name: string, label: string, value = "", opts: { type?: string; hint?: string; placeholder?: string; required?: boolean } = {}) =>
  `<div><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${opts.type ?? "text"}" value="${e(value)}"
   placeholder="${e(opts.placeholder ?? "")}" ${opts.required ? "required" : ""} autocomplete="off">${opts.hint ? `<div class="hint">${opts.hint}</div>` : ""}</div>`;
const csrf = (s: Session) => `<input type="hidden" name="_csrf" value="${e(s.csrf)}">`;

export function registerAdmin() {
  /* ---------- login ---------- */
  route("GET", "/admin/login", (req, res) => {
    if (keycloakEnabled()) {
      const state = crypto.randomBytes(12).toString("base64url");
      return redirect(res, adminLoginUrl(state), { "set-cookie": `cbg_state=${state}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=600` });
    }
    html(res, 200, page("Log in", `<div class="card login"><h1>Platform admin</h1><p class="sub">Local login (Keycloak not configured)</p>${flash(req)}
      <form method="post" action="/admin/login"><div style="display:grid;gap:12px">${field("password", "Password", "", { type: "password", required: true })}
      <button class="btn">Log in</button></div></form></div>`, null));
  });
  route("POST", "/admin/login", async (req, res) => {
    const f = await readForm(req);
    if (keycloakEnabled() || !safeEqual(f.password ?? "", config.adminPassword)) return redirect(res, "/admin/login?err=Wrong+password");
    startSession(res, "admin (local)");
  });
  route("GET", "/admin/callback", async (req, res) => {
    if (!req.query.get("state") || req.query.get("state") !== req.cookies.cbg_state) throw new HttpError(400, "bad_state", "Login expired, try again");
    const id = await adminExchangeCode(req.query.get("code") ?? "");
    if (!id.roles.includes(config.keycloak.adminRole)) throw new HttpError(403, "forbidden", `Your account needs the "${config.keycloak.adminRole}" role`);
    startSession(res, id.email || id.name);
  });
  route("GET", "/admin/logout", (_req, res) => redirect(res, "/admin/login", { "set-cookie": `${COOKIE}=; Path=/admin; Max-Age=0` }));

  /* ---------- orders ---------- */
  route("GET", "/admin", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const storeFilter = req.query.get("store") ?? "";
    const orders = listOrders({ store: storeFilter || undefined });
    const paid = orders.filter((o) => o.status === "paid");
    const all = stores.list();
    html(res, 200, page("Orders", `<h1>Orders</h1><p class="sub">Every store on the platform. Payment and status are managed here; fulfilment happens in each store's WooCommerce.</p>${flash(req)}
      <div class="grid" style="margin-bottom:18px">
        <div class="card"><div class="muted">Orders (shown)</div><div class="stat">${orders.length}</div></div>
        <div class="card"><div class="muted">Paid</div><div class="stat">${paid.length}</div></div>
        <div class="card"><div class="muted">Revenue (paid)</div><div class="stat">${thb(paid.reduce((t, o) => t + o.total, 0))}</div></div>
      </div>
      <div class="card"><form class="row" method="get"><select name="store" style="width:auto" onchange="this.form.submit()"><option value="">All stores</option>
        ${all.map((x) => `<option value="${e(x.id)}" ${x.id === storeFilter ? "selected" : ""}>${e(x.name)}</option>`).join("")}</select></form>
      <table style="margin-top:12px"><tr><th>Order</th><th>Store</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>ERP</th><th></th></tr>
      ${orders.map((o) => `<tr><td><b>${e(o.id)}</b><div class="muted" style="font-size:12px">${new Date(o.createdAt).toLocaleString("th-TH")}</div></td>
        <td>${e(o.store)}<div class="muted" style="font-size:12px">Woo #${e(o.backendOrderId)}</div></td>
        <td>${e(o.customer.name)}<div class="muted" style="font-size:12px">${e(o.customer.email)} · ${e(o.customer.phone)}</div></td>
        <td>${o.items.map((i) => `${e(i.name)}${i.size ? ` (${e(i.size)})` : ""} × ${i.qty}`).join("<br>")}</td>
        <td>${thb(o.total)}${o.shipping ? `<div class="muted" style="font-size:12px">ship ${thb(o.shipping)}</div>` : ""}</td><td>${e(o.payment.method)}<div class="muted" style="font-size:11px">${e(o.paymentRef)}</div></td>
        <td><span class="pill ${e(o.status)}">${e(o.status)}</span></td><td class="muted" style="font-size:12px">${e(o.erpStatus)}</td>
        <td>${o.status === "pending" ? `<form method="post" action="/admin/orders/${e(o.id)}/refresh">${csrf(s)}<button class="btn ghost">Check</button></form>
          ${o.paymentRef.startsWith("mock_") ? `<form method="post" action="/admin/orders/${e(o.id)}/mock-pay" style="margin-top:6px">${csrf(s)}<button class="btn ghost">Mark test paid</button></form>` : ""}` : ""}</td></tr>`).join("")
        || `<tr><td colspan="9" class="muted">No orders yet.</td></tr>`}</table></div>`, s, "orders"));
  });
  route("POST", "/admin/orders/:id/refresh", async (req, res) => {
    if (!(await guardPost(req, res))) return;
    await refreshOrder(req.params.id);
    redirect(res, "/admin?ok=Status+checked");
  });
  route("POST", "/admin/orders/:id/mock-pay", async (req, res) => {
    if (!(await guardPost(req, res))) return;
    if (config.production) throw new HttpError(404, "not_found", "Not found");
    const o = listOrders().find((x) => x.id === req.params.id);
    if (!o?.paymentRef.startsWith("mock_")) throw new HttpError(400, "not_mock", "Only test orders");
    mockMarkPaid(o.paymentRef);
    await refreshOrder(o.id);
    redirect(res, "/admin?ok=Test+payment+recorded");
  });

  /* ---------- companies ---------- */
  route("GET", "/admin/companies", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const list = companies.list();
    const storeCount = (id: string) => stores.list().filter((x) => x.companyId === id).length;
    html(res, 200, page("Companies", `<div class="row"><div><h1>Companies</h1><p class="sub">Legal entity and payment gateway — set once, shared by all its stores.</p></div>
      <a class="btn right" href="/admin/companies/new">+ Add company</a></div>${flash(req)}
      <div class="card"><table><tr><th>Company</th><th>Tax ID</th><th>Payment</th><th>Mode</th><th>Stores</th></tr>
      ${list.map((c) => `<tr><td><a href="/admin/companies/${e(c.id)}"><b>${e(c.name)}</b></a><div class="muted" style="font-size:12px">${e(c.legalName)}</div></td>
        <td>${e(c.taxId)}</td><td>${c.paymentMethods.map(e).join(", ")}<div class="muted" style="font-size:12px">${c.omiseSecretKey ? `Omise ${e(mask(c.omiseSecretKey))}` : "No Omise keys"}</div></td>
        <td><span class="pill ${c.testMode ? "pending" : "paid"}">${c.testMode ? "test" : "live"}</span></td><td>${storeCount(c.id)}</td></tr>`).join("")
        || `<tr><td colspan="5" class="muted">No companies yet.</td></tr>`}</table></div>`, s, "companies"));
  });
  route("GET", "/admin/companies/:id", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const isNew = req.params.id === "new";
    const c: Partial<Company> = isNew ? { paymentMethods: ["mock"], testMode: true } : companies.require(req.params.id);
    const m = (k: PaymentMethod) => (c.paymentMethods ?? []).includes(k) ? "checked" : "";
    html(res, 200, page(isNew ? "New company" : c.name!, `<h1>${isNew ? "New company" : e(c.name)}</h1><p class="sub"><a href="/admin/companies">← Companies</a></p>${flash(req)}
      <form method="post" action="/admin/companies">${csrf(s)}
      <div class="card"><h2>Company details</h2><div class="grid">
        ${isNew ? field("id", "Company ID", "", { required: true, placeholder: "cbg", hint: "Lowercase, used in config. Can't change later." }) : `<input type="hidden" name="id" value="${e(c.id)}">`}
        ${field("name", "Display name", c.name, { required: true })}${field("legalName", "Legal name", c.legalName, { placeholder: "บริษัท … จำกัด" })}
        ${field("taxId", "Tax ID", c.taxId)}${field("branch", "Branch", c.branch, { placeholder: "สำนักงานใหญ่" })}
        ${field("phone", "Phone", c.phone)}${field("email", "Email", c.email)}${field("logo", "Logo URL", c.logo)}
      </div><div style="margin-top:14px"><label>Address (for receipts / tax invoices)</label><textarea name="address" rows="2">${e(c.address)}</textarea></div></div>
      <div class="card"><h2>Payment gateway (Omise)</h2><div class="grid">
        ${field("omisePublicKey", "Omise public key", c.omisePublicKey, { placeholder: "pkey_test_…" })}
        ${field("omiseSecretKey", "Omise secret key", "", { type: "password", placeholder: c.omiseSecretKey ? `saved: ${mask(c.omiseSecretKey)} — leave blank to keep` : "skey_test_…", hint: "Encrypted in the database. Never shown again." })}
      </div><div style="margin-top:14px"><label>Payment methods</label><div class="checks">
        <label><input type="checkbox" name="pm" value="promptpay" ${m("promptpay")}> PromptPay</label>
        <label><input type="checkbox" name="pm" value="card" ${m("card")}> Card</label>
        <label><input type="checkbox" name="pm" value="mock" ${m("mock")}> Test payment</label></div></div>
      <div style="margin-top:14px"><label>Mode</label><select name="testMode" style="width:auto"><option value="1" ${c.testMode !== false ? "selected" : ""}>Test</option><option value="0" ${c.testMode === false ? "selected" : ""}>Live</option></select>
      <div class="hint">In test mode without Omise keys, PromptPay and card are simulated so you can try the full flow.</div></div></div>
      <button class="btn">Save company</button></form>`, s, "companies"));
  });
  route("POST", "/admin/companies", async (req, res) => {
    const g = await guardPost(req, res); if (!g) return;
    const f = g.f;
    if (!/^[a-z0-9-]{2,40}$/.test(f.id ?? "")) return redirect(res, "/admin/companies/new?err=Company+ID:+2-40+lowercase+letters,+numbers+or+dashes");
    const methods = (f.pm ?? "").split(",").filter(Boolean) as PaymentMethod[];
    const testMode = f.testMode !== "0";
    if (!testMode && methods.includes("mock")) return redirect(res, `/admin/companies/${f.id}?err=Turn+off+Test+payment+before+going+live`);
    companies.save({ id: f.id, name: f.name, legalName: f.legalName, taxId: f.taxId, branch: f.branch, address: f.address, phone: f.phone,
      email: f.email, logo: f.logo, omisePublicKey: f.omisePublicKey?.trim(), omiseSecretKey: f.omiseSecretKey?.trim(), paymentMethods: methods, testMode });
    redirect(res, `/admin/companies/${f.id}?ok=Saved`);
  });

  /* ---------- stores ---------- */
  route("GET", "/admin/stores", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const comps = new Map(companies.list().map((c) => [c.id, c.name]));
    html(res, 200, page("Stores", `<div class="row"><div><h1>Stores</h1><p class="sub">Each website: which company it sells under and where its products live.</p></div>
      <a class="btn right" href="/admin/stores/new">+ Add store</a></div>${flash(req)}
      <div class="card"><table><tr><th>Store</th><th>Company</th><th>Backend</th><th>ERP</th><th>API</th></tr>
      ${stores.list().map((x) => `<tr><td><a href="/admin/stores/${e(x.id)}"><b>${e(x.name)}</b></a><div class="muted" style="font-size:12px">${e(x.url)}</div></td>
        <td>${e(comps.get(x.companyId))}</td><td>${e(x.backendType)}<div class="muted" style="font-size:12px">${e(x.backendUrl)}</div></td><td>${e(x.erpType)}</td>
        <td><code>/v1/stores/${e(x.id)}</code></td></tr>`).join("") || `<tr><td colspan="5" class="muted">No stores yet.</td></tr>`}</table></div>`, s, "stores"));
  });
  route("GET", "/admin/stores/:id", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const isNew = req.params.id === "new";
    const x: Partial<Store> = isNew ? { backendType: "woocommerce", currency: "THB", erpType: "none" } : stores.require(req.params.id);
    const comps = companies.list();
    if (!comps.length) return redirect(res, "/admin/companies/new?err=Add+a+company+first");
    html(res, 200, page(isNew ? "New store" : x.name!, `<h1>${isNew ? "New store" : e(x.name)}</h1><p class="sub"><a href="/admin/stores">← Stores</a></p>${flash(req)}
      <form method="post" action="/admin/stores">${csrf(s)}
      <div class="card"><h2>Website</h2><div class="grid">
        ${isNew ? field("id", "Store ID", "", { required: true, placeholder: "printpro", hint: "Used by the website: COMMERCE_STORE_ID" }) : `<input type="hidden" name="id" value="${e(x.id)}">`}
        ${field("name", "Store name", x.name, { required: true })}${field("url", "Website URL", x.url, { placeholder: "https://shop.example.com" })}
        <div><label>Company</label><select name="companyId">${comps.map((c) => `<option value="${e(c.id)}" ${c.id === x.companyId ? "selected" : ""}>${e(c.name)}</option>`).join("")}</select>
          <div class="hint">Company details and payment keys come from here.</div></div>
        ${field("orderPrefix", "Order number prefix", x.orderPrefix, { placeholder: "PP" })}${field("currency", "Currency", x.currency)}
      </div></div>
      <div class="card"><h2>Backend (WooCommerce)</h2><div class="grid">
        <input type="hidden" name="backendType" value="woocommerce">
        ${field("backendUrl", "WordPress URL", x.backendUrl, { placeholder: "http://localhost:8080" })}
        ${field("backendUser", "API user", x.backendUser, { placeholder: "platform-api" })}
        ${field("backendSecret", "Application password", "", { type: "password", placeholder: x.backendSecret ? "saved — leave blank to keep" : "xxxx xxxx xxxx xxxx", hint: "WordPress › Users › Application Passwords. Encrypted." })}
      </div>${isNew ? "" : `<div class="row" style="margin-top:14px"><button class="btn ghost" formaction="/admin/stores/${e(x.id)}/test">Test connection</button></div>`}</div>
      <div class="card"><h2>Shipping</h2><div class="grid">
        ${field("shipFirst", "First item (฿)", String(x.shipping?.first ?? 0), { type: "number" })}
        ${field("shipAdditional", "Each additional item (฿)", String(x.shipping?.additional ?? 0), { type: "number" })}
        ${field("shipFreeOver", "Free shipping when subtotal ≥ (฿)", String(x.shipping?.freeOver ?? 0), { type: "number", hint: "0 = never free" })}
      </div></div>
      <div class="card"><h2>ERP</h2><div class="grid">
        <div><label>Connector</label><select name="erpType"><option value="none" ${x.erpType === "none" ? "selected" : ""}>None (later)</option>
          <option value="webhook" ${x.erpType === "webhook" ? "selected" : ""}>Webhook — POST paid orders</option></select></div>
        ${field("erpUrl", "ERP webhook URL", x.erpUrl)}
        ${field("erpSecret", "Signing secret", "", { type: "password", placeholder: x.erpSecret ? "saved — leave blank to keep" : "", hint: "HMAC-SHA256 in header x-cbg-signature" })}
      </div></div>
      <button class="btn">Save store</button></form>`, s, "stores"));
  });
  route("POST", "/admin/stores", async (req, res) => {
    const g = await guardPost(req, res); if (!g) return;
    const f = g.f;
    try {
      stores.save({ id: f.id, name: f.name, url: f.url, companyId: f.companyId, backendType: "woocommerce", backendUrl: f.backendUrl,
        backendUser: f.backendUser, backendSecret: f.backendSecret, currency: f.currency, orderPrefix: f.orderPrefix,
        erpType: f.erpType === "webhook" ? "webhook" : "none", erpUrl: f.erpUrl, erpSecret: f.erpSecret,
        shipping: { first: Number(f.shipFirst), additional: Number(f.shipAdditional), freeOver: Number(f.shipFreeOver) } });
    } catch (err) {
      return redirect(res, `/admin/stores/${encodeURIComponent(f.id || "new")}?err=${encodeURIComponent((err as Error).message)}`);
    }
    redirect(res, `/admin/stores/${f.id}?ok=Saved`);
  });
  route("POST", "/admin/stores/:id/test", async (req, res) => {
    if (!(await guardPost(req, res))) return;
    const r = await storeContext(req.params.id).backend.test();
    redirect(res, `/admin/stores/${req.params.id}?${r.ok ? "ok" : "err"}=${encodeURIComponent(r.message)}`);
  });
  /* ---------- collection partners (artists) ---------- */
  route("GET", "/admin/partners", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const list = partners.list().sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
    const pending = list.filter((p) => p.status === "pending").length;
    html(res, 200, page("Partners", `<h1>Collection partners</h1><p class="sub">Artists who apply on the website. Approve, link their collection(s) and set the royalty — they then see sales for those collections only.</p>${flash(req)}
      ${pending ? `<div class="flash ok">${pending} application${pending > 1 ? "s" : ""} waiting for review</div>` : ""}
      <div class="card"><table><tr><th>Artist</th><th>Account</th><th>Store</th><th>Collections</th><th>Royalty</th><th>Status</th><th>Applied</th></tr>
      ${list.map((p) => `<tr><td><a href="/admin/partners/${e(p.id)}"><b>${e(p.artistName)}</b></a></td>
        <td>${e(p.name)}<div class="muted" style="font-size:12px">${e(p.email)}</div></td><td>${e(p.storeId)}</td>
        <td>${p.collections.map((c) => `<code>${e(c)}</code>`).join(" ") || `<span class="muted">—</span>`}</td><td>${p.royaltyPct}%</td>
        <td><span class="pill ${e(p.status)}">${e(p.status)}</span></td><td class="muted">${new Date(p.createdAt).toLocaleDateString("th-TH")}</td></tr>`).join("")
        || `<tr><td colspan="7" class="muted">No applications yet.</td></tr>`}</table></div>`, s, "partners"));
  });
  route("GET", "/admin/partners/:id", async (req, res) => {
    const s = guard(req, res); if (!s) return;
    const p = partners.get(req.params.id);
    if (!p) throw new HttpError(404, "not_found", "No such partner");
    const cols = await storeContext(p.storeId).backend.collections().catch(() => []);
    const known = new Set(cols.map((c) => c.slug));
    const all = [...cols, ...p.collections.filter((c) => !known.has(c)).map((slug) => ({ slug, name: slug + " (not found)" }))];
    const st = (v: PartnerStatus, l: string) => `<option value="${v}" ${p.status === v ? "selected" : ""}>${l}</option>`;
    html(res, 200, page(p.artistName, `<h1>${e(p.artistName)}</h1><p class="sub"><a href="/admin/partners">← Partners</a></p>${flash(req)}
      <div class="card"><h2>Application</h2><table>
        <tr><th style="width:180px">Account</th><td>${e(p.name)} · ${e(p.email)}</td></tr>
        <tr><th>Phone</th><td>${e(p.phone) || "—"}</td></tr>
        <tr><th>Royalty requested</th><td>${p.requestedPct ? `<b>${p.requestedPct}%</b>` : "—"}</td></tr>
        <tr><th>Links / portfolio</th><td style="white-space:pre-wrap">${e(p.links) || "—"}</td></tr>
        <tr><th>Message</th><td style="white-space:pre-wrap">${e(p.message) || "—"}</td></tr>
        <tr><th>Applied</th><td>${new Date(p.createdAt).toLocaleString("th-TH")}</td></tr></table></div>
      <form method="post" action="/admin/partners/${e(p.id)}">${csrf(s)}
      <div class="card"><h2>Partner settings</h2><div class="grid">
        ${field("artistName", "Artist / brand name (shown on dashboard)", p.artistName, { required: true })}
        <div><label for="status">Status</label><select id="status" name="status">${st("pending", "Pending review")}${st("approved", "Approved — can see sales")}${st("rejected", "Rejected (can re-apply)")}${st("suspended", "Suspended — no access")}</select></div>
        ${field("royaltyPct", "Royalty % of item sales (agreed)", String(p.royaltyPct), { type: "number", hint: `Artist asked for ${p.requestedPct || "—"}%. Of item price × qty on paid orders, excluding shipping.` })}
      </div>
      <div style="margin-top:16px"><label>Collections this partner can see</label><div class="checks" style="flex-wrap:wrap">
        ${all.map((c) => `<label><input type="checkbox" name="col_${e(c.slug)}" ${p.collections.includes(c.slug) ? "checked" : ""}> ${e(c.name)} <code>${e(c.slug)}</code></label>`).join("") || `<span class="muted">No collections found in WooCommerce.</span>`}
      </div><div class="hint">Collections = WooCommerce product categories. Only paid orders of products in these collections are counted.</div></div>
      <div style="margin-top:16px"><label for="adminNote">Internal note (not shown to partner)</label><textarea id="adminNote" name="adminNote" rows="3">${e(p.adminNote)}</textarea></div>
      </div><button class="btn">Save</button></form>
      ${p.status === "approved" ? await payoutsCard(p, s) : ""}`, s, "partners"));
  });

  async function payoutsCard(p: NonNullable<ReturnType<typeof partners.get>>, s: Session) {
    const st = await statement(p, p.storeId);
    const unpaid = st.statement.filter((m) => m.status === "unpaid");
    const from = unpaid.length ? unpaid[unpaid.length - 1].month : "", to = unpaid.length ? unpaid[0].month : "";
    const pill = (x: string) => `<span class="pill ${x === "paid" ? "paid" : x === "unpaid" ? "pending" : ""}">${x === "open" ? "this month" : x}</span>`;
    return `<div class="card"><h2>Royalty payouts</h2>
      <p class="sub">Paid on the ${PAYOUT_DAY}th for the previous month(s). Minimum ${thb(MIN_PAYOUT)} — smaller balances roll over. Unpaid now: <b>${thb(st.payoutSummary.unpaid)}</b> · paid so far: ${thb(st.payoutSummary.paid)}</p>
      <table><tr><th>Month</th><th>Units</th><th>Item sales</th><th>Royalty (${p.royaltyPct}%)</th><th>Status</th></tr>
      ${st.statement.map((m) => `<tr><td>${m.month}</td><td>${m.units}</td><td>${thb(m.sales)}</td><td><b>${thb(m.royalty)}</b></td><td>${pill(m.status)}${m.paidAt ? ` <span class="muted">${e(m.paidAt)}</span>` : ""}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">No paid orders yet.</td></tr>`}</table>
      <h2 style="margin-top:24px">Record a payment</h2>
      <form method="post" action="/admin/partners/${e(p.id)}/payouts" id="payout-form">${csrf(s)}
        <div class="grid">
          ${field("from", "From month", from, { type: "month", required: true })}
          ${field("to", "To month", to, { type: "month", required: true })}
          ${field("amount", "Amount paid (THB)", String(st.payoutSummary.unpaid || ""), { type: "number", required: true, hint: "Prefilled with all unpaid months. Net of withholding tax if you deducted it." })}
          ${field("paidAt", "Payment date", new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), { type: "date", required: true })}
          ${field("reference", "Bank reference / note", "", {})}
          <div><label for="proof-file">Proof of payment (JPG, PNG, PDF · max 8 MB)</label><input id="proof-file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><input type="hidden" name="proof" id="proof"></div>
        </div><button class="btn">Save payment</button></form>
      <script>
        document.getElementById("proof-file").addEventListener("change", (ev) => {
          const f = ev.target.files[0]; if (!f) return;
          if (f.size > 8e6) { alert("File is too large (max 8 MB)"); ev.target.value = ""; return; }
          const r = new FileReader(); r.onload = () => { document.getElementById("proof").value = r.result; }; r.readAsDataURL(f);
        });
      </script>
      ${st.payouts.length ? `<h2 style="margin-top:24px">Payments made</h2><table><tr><th>Paid</th><th>Covers</th><th>Amount</th><th>Reference</th><th>Proof</th><th></th></tr>
        ${st.payouts.map((x) => `<tr><td>${e(x.paidAt)}</td><td>${e(x.from)}${x.to !== x.from ? " → " + e(x.to) : ""}</td><td><b>${thb(x.amount)}</b></td><td>${e(x.reference) || "—"}</td>
          <td>${x.hasProof ? `<a href="/admin/partners/${e(p.id)}/payouts/${e(x.id)}/proof" target="_blank">View</a>` : "—"}</td>
          <td><form method="post" action="/admin/partners/${e(p.id)}/payouts/${e(x.id)}/delete" onsubmit="return confirm('Delete this payment record?')">${csrf(s)}<button class="btn" style="background:transparent;border:1px solid var(--line);padding:4px 10px">Delete</button></form></td></tr>`).join("")}</table>` : ""}
    </div>`;
  }
  route("POST", "/admin/partners/:id/payouts", async (req, res) => {
    const g = await guardPost(req, res, 12_000_000); if (!g) return;
    const to = `/admin/partners/${encodeURIComponent(req.params.id)}`;
    try {
      if (!partners.get(req.params.id)) throw new Error("No such partner");
      payouts.create(req.params.id, { from: g.f.from ?? "", to: g.f.to ?? "", amount: Number(g.f.amount), paidAt: g.f.paidAt ?? "", reference: g.f.reference ?? "", proof: g.f.proof || undefined });
    } catch (err) { return redirect(res, `${to}?err=${encodeURIComponent((err as Error).message)}`); }
    redirect(res, `${to}?ok=Payment+recorded`);
  });
  route("POST", "/admin/partners/:id/payouts/:pid/delete", async (req, res) => {
    const g = await guardPost(req, res); if (!g) return;
    payouts.remove(req.params.id, req.params.pid);
    redirect(res, `/admin/partners/${encodeURIComponent(req.params.id)}?ok=Payment+deleted`);
  });
  route("GET", "/admin/partners/:id/payouts/:pid/proof", (req, res) => {
    const s = guard(req, res); if (!s) return;
    const f = payouts.proof(req.params.id, req.params.pid);
    res.writeHead(200, { "content-type": f.type, "content-disposition": `inline; filename="${f.name}"`, "cache-control": "private, no-store" });
    res.end(f.body);
  });
  route("POST", "/admin/partners/:id", async (req, res) => {
    const g = await guardPost(req, res); if (!g) return;
    const f = g.f;
    try {
      if (!partners.get(req.params.id)) throw new Error("No such partner");
      const collections = Object.keys(f).filter((k) => k.startsWith("col_")).map((k) => k.slice(4));
      if (f.status === "approved" && !collections.length) throw new Error("Pick at least one collection before approving");
      partners.update(req.params.id, { status: f.status as PartnerStatus, collections, royaltyPct: Number(f.royaltyPct || 0), adminNote: f.adminNote ?? "", artistName: f.artistName ?? "" });
    } catch (err) {
      return redirect(res, `/admin/partners/${encodeURIComponent(req.params.id)}?err=${encodeURIComponent((err as Error).message)}`);
    }
    redirect(res, `/admin/partners/${encodeURIComponent(req.params.id)}?ok=Saved`);
  });
}
