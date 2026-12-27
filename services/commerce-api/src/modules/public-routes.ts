import { Readable } from "node:stream";
import { route, json, readJson, HttpError } from "../core/http.ts";
import { optionalCustomer, requireCustomer } from "../core/auth.ts";
import { config, keycloakEnabled, mockAuthEnabled } from "../core/config.ts";
import { safeEqual } from "../core/crypto.ts";
import { storeContext } from "./stores.ts";
import { checkout, getOrder, listOrders, ordersForCustomer, orderByPaymentRef, refreshOrder } from "./orders.ts";
import { mockMarkPaid } from "../payments/mock.ts";
import { evaluateCoupon } from "./coupons.ts";
import { shippingFee } from "../../../../packages/commerce-sdk/src/shipping.ts";
import { partners, partnerView, partnerSales, partnerProof, type PartnerApplication } from "./partners.ts";
import type { CheckoutRequest, StoreConfig } from "../../../../packages/commerce-sdk/src/types.ts";

/** Public API used by every storefront: /v1/stores/:store/… */
export function registerPublicRoutes() {
  route("GET", "/health", (_req, res) => json(res, 200, { ok: true }));

  route("GET", "/v1/stores/:store/config", (req, res) => {
    const { store, company } = storeContext(req.params.store);
    const body: StoreConfig = {
      store: { id: store.id, name: store.name, url: store.url, currency: store.currency },
      company: { id: company.id, name: company.name, legalName: company.legalName, taxId: company.taxId, branch: company.branch,
        address: company.address, phone: company.phone, email: company.email, logo: company.logo },
      payments: { methods: company.paymentMethods, omisePublicKey: company.omisePublicKey, testMode: company.testMode },
      shipping: store.shipping,
      auth: { keycloak: keycloakEnabled(), mock: mockAuthEnabled() },
    };
    json(res, 200, body);
  });

  route("GET", "/v1/stores/:store/products", async (req, res) =>
    json(res, 200, await storeContext(req.params.store).backend.products(req.query.get("collection") ?? undefined)));
  route("GET", "/v1/stores/:store/products/:slug", async (req, res) => {
    const p = await storeContext(req.params.store).backend.product(req.params.slug);
    if (!p) throw new HttpError(404, "product_not_found", "Product not found");
    json(res, 200, p);
  });
  route("GET", "/v1/stores/:store/collections", async (req, res) => json(res, 200, await storeContext(req.params.store).backend.collections()));
  // Product images, proxied from the store backend so WordPress stays private.
  route("GET", "/v1/stores/:store/media/*", async (req, res) => {
    const path = req.path.replace(/^\/v1\/stores\/[^/]+\/media\//, "");
    if (!/^[\w\-./]+\.(jpe?g|png|webp|gif|avif)$/i.test(path) || path.includes("..")) throw new HttpError(404, "not_found", "No such image");
    const upstream = await storeContext(req.params.store).backend.media(path);
    if (!upstream.ok || !upstream.body) throw new HttpError(404, "not_found", "No such image");
    res.writeHead(200, {
      "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      ...(upstream.headers.get("content-length") ? { "content-length": upstream.headers.get("content-length")! } : {}),
      "x-content-type-options": "nosniff",
    });
    Readable.fromWeb(upstream.body as import("node:stream/web").ReadableStream).pipe(res);
  });

  route("POST", "/v1/stores/:store/checkout", async (req, res) => {
    const user = await optionalCustomer(req);
    json(res, 201, await checkout(req.params.store, await readJson<CheckoutRequest>(req), user));
  });

  route("GET", "/v1/stores/:store/orders/:id", async (req, res) => {
    const key = req.query.get("key") ?? "";
    getOrder(req.params.store, req.params.id, key); // auth check first
    await refreshOrder(req.params.id).catch((e) => console.error("[orders] refresh:", (e as Error).message));
    json(res, 200, getOrder(req.params.store, req.params.id, key));
  });

  route("GET", "/v1/stores/:store/me/orders", async (req, res) => {
    const user = await requireCustomer(req);
    storeContext(req.params.store);
    json(res, 200, ordersForCustomer(req.params.store, user));
  });

  // Collection partners (artists): apply, see own status, see own collections' sales.
  // Discount code preview for the cart (WooCommerce coupon). The checkout re-checks it.
  route("POST", "/v1/stores/:store/coupons/check", async (req, res) => {
    const ctx = storeContext(req.params.store);
    const b = await readJson<{ code: string; items: { productId: number; size?: string; qty: number }[]; email?: string }>(req);
    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) throw new HttpError(400, "bad_request", "Cart is empty");
    const lines = [];
    for (const i of b.items) {
      const p = await ctx.backend.productById(Number(i.productId));
      if (p) lines.push({ productId: p.id, qty: Math.max(1, Math.min(99, Number(i.qty) || 1)), price: p.price, collection: p.collection });
    }
    const r = await evaluateCoupon(ctx, String(b.code ?? ""), lines, b.email);
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const shipping = r.freeShipping ? 0 : shippingFee(ctx.store.shipping, subtotal, lines.reduce((a, l) => a + l.qty, 0));
    json(res, 200, { ...r, subtotal, shipping, total: Math.round((subtotal - r.discount + shipping) * 100) / 100 });
  });

  route("GET", "/v1/stores/:store/me/partner", async (req, res) => {
    const user = await requireCustomer(req);
    storeContext(req.params.store);
    json(res, 200, partnerView(partners.forUser(req.params.store, user.sub)));
  });
  route("POST", "/v1/stores/:store/me/partner", async (req, res) => {
    const user = await requireCustomer(req);
    storeContext(req.params.store);
    json(res, 201, partnerView(partners.apply(req.params.store, user, await readJson<PartnerApplication>(req))));
  });
  route("GET", "/v1/stores/:store/me/partner/sales", async (req, res) => {
    const user = await requireCustomer(req);
    json(res, 200, await partnerSales(req.params.store, user, req.query.get("from"), req.query.get("to")));
  });
  route("GET", "/v1/stores/:store/me/partner/payouts/:id/proof", async (req, res) => {
    const user = await requireCustomer(req);
    const f = partnerProof(req.params.store, user, req.params.id);
    res.writeHead(200, { "content-type": f.type, "content-disposition": `inline; filename="${f.name}"`, "cache-control": "private, no-store" });
    res.end(f.body);
  });

  // Back office edited → drop the API's short catalog cache (storefront then refetches).
  route("POST", "/v1/stores/:store/revalidate", (req, res) => {
    if (!config.revalidateSecret || !safeEqual(String(req.headers["x-revalidate-secret"] ?? ""), config.revalidateSecret))
      throw new HttpError(401, "unauthorized", "Bad secret");
    storeContext(req.params.store).backend.clearCache();
    json(res, 200, { ok: true });
  });

  // Omise webhook: never trust the body — re-fetch the charge from Omise via refreshOrder.
  route("POST", "/v1/webhooks/omise", async (req, res) => {
    const evt = await readJson<{ key?: string; data?: { object?: string; id?: string } }>(req);
    const ref = evt.data?.object === "charge" ? evt.data.id : undefined;
    const id = ref ? orderByPaymentRef(ref) : null;
    if (id) await refreshOrder(id);
    json(res, 200, { received: true });
  });

  // Test payments only: simulate a customer paying a mock PromptPay QR.
  route("POST", "/v1/stores/:store/orders/:id/mock-pay", async (req, res) => {
    if (config.production) throw new HttpError(404, "not_found", "Not found");
    const key = req.query.get("key") ?? "";
    const o = getOrder(req.params.store, req.params.id, key);
    const ref = listOrders({ store: req.params.store }).find((x) => x.id === o.id)?.paymentRef ?? "";
    if (!ref.startsWith("mock_")) throw new HttpError(400, "not_mock", "Only test orders can be paid this way");
    mockMarkPaid(ref);
    await refreshOrder(o.id);
    json(res, 200, getOrder(req.params.store, o.id, key));
  });
}
