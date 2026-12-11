import { route, json, readJson, HttpError } from "../core/http.ts";
import { optionalCustomer, requireCustomer } from "../core/auth.ts";
import { config, keycloakEnabled } from "../core/config.ts";
import { safeEqual } from "../core/crypto.ts";
import { storeContext } from "./stores.ts";
import { checkout, getOrder, listOrders, ordersForCustomer, orderByPaymentRef, refreshOrder } from "./orders.ts";
import { mockMarkPaid } from "../payments/mock.ts";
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
      auth: { keycloak: keycloakEnabled() },
    };
    json(res, 200, body);
  });

  route("GET", "/v1/stores/:store/site", async (req, res) => json(res, 200, await storeContext(req.params.store).backend.site()));
  route("GET", "/v1/stores/:store/products", async (req, res) =>
    json(res, 200, await storeContext(req.params.store).backend.products(req.query.get("collection") ?? undefined)));
  route("GET", "/v1/stores/:store/products/:slug", async (req, res) => {
    const p = await storeContext(req.params.store).backend.product(req.params.slug);
    if (!p) throw new HttpError(404, "product_not_found", "Product not found");
    json(res, 200, p);
  });
  route("GET", "/v1/stores/:store/collections", async (req, res) => json(res, 200, await storeContext(req.params.store).backend.collections()));
  route("GET", "/v1/stores/:store/pages/:slug", async (req, res) => {
    const p = await storeContext(req.params.store).backend.page(req.params.slug);
    if (!p) throw new HttpError(404, "page_not_found", "Page not found");
    json(res, 200, p);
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
    const key = req.query.get("key") ?? "";
    const o = getOrder(req.params.store, req.params.id, key);
    const ref = listOrders({ store: req.params.store }).find((x) => x.id === o.id)?.paymentRef ?? "";
    if (!ref.startsWith("mock_")) throw new HttpError(400, "not_mock", "Only test orders can be paid this way");
    mockMarkPaid(ref);
    await refreshOrder(o.id);
    json(res, 200, getOrder(req.params.store, o.id, key));
  });
}
