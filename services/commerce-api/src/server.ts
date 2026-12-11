import { assertConfig, config, keycloakEnabled } from "./core/config.ts";
import { createServer } from "./core/http.ts";
import { registerPublicRoutes } from "./modules/public-routes.ts";
import { registerAdmin } from "./admin/admin.ts";
import { bootstrap } from "./bootstrap.ts";
import { retryBackendUpdates } from "./modules/orders.ts";

/**
 * CBG Commerce API — one layer over every store's WooCommerce.
 * Companies (legal info + payment gateway) and stores are set up once here; each website
 * just calls /v1/stores/<its id>/… through @cbg/commerce-sdk.
 */
assertConfig();
registerPublicRoutes();
registerAdmin();
await bootstrap();

setInterval(() => void retryBackendUpdates(), 60_000).unref();

createServer().listen(config.port, () => {
  console.log(`
  CBG Commerce API     ${config.publicUrl}
  Platform admin       ${config.publicUrl}/admin   (${keycloakEnabled() ? "Keycloak login" : "password: PLATFORM_ADMIN_PASSWORD in .env"})
  Health               ${config.publicUrl}/health
`);
});
