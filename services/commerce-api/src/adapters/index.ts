import type { Store } from "../modules/stores.ts";
import type { Backend } from "./types.ts";
import { wooBackend } from "./woocommerce.ts";

export type { Backend, BackendOrderInput } from "./types.ts";

/** Pick the backend adapter for a store. Add new backends here. */
export function createBackend(store: Store): Backend {
  switch (store.backendType) {
    case "woocommerce":
      return wooBackend({ url: store.backendUrl, user: store.backendUser, password: store.backendSecret });
    default:
      throw new Error(`Unknown backend type: ${store.backendType}`);
  }
}
