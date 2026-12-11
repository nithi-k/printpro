/**
 * One .env at the repo root, shared by the back office, the Commerce API and every shop.
 * Missing values are generated on first run. Never commit .env.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(root, ".env");
const rnd = (n) => crypto.randomBytes(n).toString("base64url").slice(0, n);

export function ensureEnv() {
  const lines = fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf8").split("\n") : ["# CBG Commerce local settings (not committed)"];
  const env = Object.fromEntries(lines.filter((l) => /^[A-Z0-9_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
  const wpPort = Number(process.env.WP_PORT || 8080);
  const apiPort = Number(env.COMMERCE_API_PORT || 4000);
  const want = {
    // WordPress back office (products + content)
    WP_URL: env.WP_URL || `http://localhost:${wpPort}`,
    NEXT_PUBLIC_WP_URL: env.NEXT_PUBLIC_WP_URL || env.WP_URL || `http://localhost:${wpPort}`,
    ADMIN_USER: env.ADMIN_USER || "admin",
    ADMIN_PASSWORD: env.ADMIN_PASSWORD || rnd(16),
    TEAM_USER: env.TEAM_USER || "printpro-team",
    TEAM_PASSWORD: env.TEAM_PASSWORD || rnd(16),
    // Shared secrets
    REVALIDATE_SECRET: env.REVALIDATE_SECRET && env.REVALIDATE_SECRET !== "change-me-local-secret" ? env.REVALIDATE_SECRET : rnd(32),
    WP_PLATFORM_SECRET: env.WP_PLATFORM_SECRET || rnd(32),
    // Commerce API (one layer over every store)
    COMMERCE_API_PORT: String(apiPort),
    COMMERCE_API_URL: env.COMMERCE_API_URL || `http://localhost:${apiPort}`,
    PLATFORM_SECRET_KEY: env.PLATFORM_SECRET_KEY || rnd(48),
    PLATFORM_ADMIN_PASSWORD: env.PLATFORM_ADMIN_PASSWORD || rnd(16),
    // PrintPro shop
    COMMERCE_STORE_ID: env.COMMERCE_STORE_ID || "printpro",
    NEXTAUTH_URL: env.NEXTAUTH_URL || "http://localhost:3000",
    NEXTAUTH_SECRET: env.NEXTAUTH_SECRET || rnd(32),
    // Keycloak (optional — leave empty until Keycloak is running; login is hidden while empty)
    KEYCLOAK_ADMIN_USER: env.KEYCLOAK_ADMIN_USER || "admin",
    KEYCLOAK_ADMIN_PASSWORD: env.KEYCLOAK_ADMIN_PASSWORD || rnd(16),
    KEYCLOAK_ISSUER: env.KEYCLOAK_ISSUER ?? "",
    KEYCLOAK_SHOP_CLIENT_ID: env.KEYCLOAK_SHOP_CLIENT_ID ?? "",
    KEYCLOAK_SHOP_CLIENT_SECRET: env.KEYCLOAK_SHOP_CLIENT_SECRET ?? "",
    KEYCLOAK_ADMIN_CLIENT_ID: env.KEYCLOAK_ADMIN_CLIENT_ID ?? "",
    KEYCLOAK_ADMIN_CLIENT_SECRET: env.KEYCLOAK_ADMIN_CLIENT_SECRET ?? "",
  };
  let changed = false;
  for (const [k, v] of Object.entries(want)) {
    if (env[k] === v) continue;
    const i = lines.findIndex((l) => l.startsWith(`${k}=`));
    if (i >= 0) lines[i] = `${k}=${v}`;
    else lines.push(`${k}=${v}`);
    changed = true;
  }
  if (changed) fs.writeFileSync(envFile, lines.join("\n").replace(/\n*$/, "\n"));
  return { ...env, ...want };
}

// `node scripts/env.mjs` → create/complete .env
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ensureEnv();
  console.log(`.env ready: ${envFile}`);
}
