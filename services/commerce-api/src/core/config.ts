import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

/** Repo root (…/services/commerce-api/src/core → 4 levels up). */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

// Load the shared .env at the repo root (does not override real environment variables).
const envFile = path.join(ROOT, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

const env = (k: string, d = "") => process.env[k] || d;

export const config = {
  /** PLATFORM_ENV=production on the live server: test (mock) payments are switched off everywhere. */
  production: env("PLATFORM_ENV") === "production",
  port: Number(env("COMMERCE_API_PORT", "4000")),
  publicUrl: env("COMMERCE_API_URL", `http://localhost:${env("COMMERCE_API_PORT", "4000")}`).replace(/\/$/, ""),
  dataDir: path.resolve(ROOT, env("COMMERCE_DATA_DIR", ".commerce-data")),
  /** 32+ chars. Encrypts payment keys and backend passwords at rest. Keep it secret, never change it after go-live. */
  secretKey: env("PLATFORM_SECRET_KEY"),
  /** Local admin login when Keycloak is not configured. */
  adminPassword: env("PLATFORM_ADMIN_PASSWORD"),
  keycloak: {
    issuer: env("KEYCLOAK_ISSUER").replace(/\/$/, ""),             // e.g. http://localhost:8180/realms/cbg
    adminClientId: env("KEYCLOAK_ADMIN_CLIENT_ID", "platform-admin"),
    adminClientSecret: env("KEYCLOAK_ADMIN_CLIENT_SECRET"),
    adminRole: env("KEYCLOAK_ADMIN_ROLE", "platform-admin"),
  },
  /** DEV only: storefront signs in "mock" users (no Keycloak) with this shared secret. Refused when production. */
  mockAuth: env("MOCK_AUTH") === "1" ? env("MOCK_AUTH_SECRET") : "",
  /** Shared with WordPress + storefronts for cache refresh calls. */
  revalidateSecret: env("REVALIDATE_SECRET"),
};

export const keycloakEnabled = () => Boolean(config.keycloak.issuer);
export const mockAuthEnabled = () => Boolean(config.mockAuth) && !config.production;

export function assertConfig() {
  if (!config.secretKey || config.secretKey.length < 32) {
    throw new Error("PLATFORM_SECRET_KEY must be set (32+ characters). Run `npm run dev` once to generate .env, or add it yourself.");
  }
  if (config.mockAuth && config.production) throw new Error("MOCK_AUTH must not be used with PLATFORM_ENV=production.");
  if (config.mockAuth && config.mockAuth.length < 32) throw new Error("MOCK_AUTH_SECRET must be 32+ characters.");
  if (!keycloakEnabled() && !config.adminPassword) {
    throw new Error("Set PLATFORM_ADMIN_PASSWORD (or configure KEYCLOAK_ISSUER) so the admin pages are protected.");
  }
}

export const newId = (prefix = "") => prefix + crypto.randomBytes(9).toString("base64url");
