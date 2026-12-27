/**
 * Creates/completes the PROD settings file (default /opt/printpro/.env) with fresh random secrets,
 * then writes the Keycloak realm for PROD (redirect URLs + client secrets) next to it.
 * Existing values are never changed. Runs on the server: node make-env.mjs /work/.env
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = process.argv[2] || "/opt/printpro/.env";
const here = path.dirname(fileURLToPath(import.meta.url));
const rnd = (n) => crypto.randomBytes(n * 2).toString("base64url").replace(/[-_]/g, "").slice(0, n);

const DOMAIN = process.env.DOMAIN || "printpromerch.com";
// DEV_HOST=<server IP> → DEV settings: plain HTTP on :8080 (shop) / :8081 (back office), mock users, no Keycloak, no email
const DEV = process.env.DEV_HOST || "";
const SHOP = DEV ? `http://${DEV}:8080` : `https://${DOMAIN}`;
const ADMIN = DEV ? `http://${DEV}:8081` : `https://admin.${DOMAIN}`;
const AUTH = `https://auth.${DOMAIN}`;

const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n") : [`# PrintPro ${DEV ? "DEV" : "PROD"} settings — secrets. Never commit or share this file.`];
const have = Object.fromEntries(lines.filter((l) => /^[A-Z0-9_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const want = {
  PLATFORM_ENV: "production",
  DOMAIN,
  SHOP_URL: SHOP,
  WP_PUBLIC_URL: ADMIN,
  AUTH_PUBLIC_URL: AUTH,
  // WordPress
  WP_URL: "http://wordpress",
  NEXT_PUBLIC_WP_URL: ADMIN,
  ADMIN_USER: "admin",
  ADMIN_PASSWORD: rnd(20),
  ADMIN_EMAIL: "support@printpromerch.com",
  TEAM_USER: "printpro-team",
  TEAM_PASSWORD: rnd(20),
  DB_PASSWORD: rnd(24),
  DB_ROOT_PASSWORD: rnd(24),
  // Shared secrets
  REVALIDATE_SECRET: rnd(40),
  WP_PLATFORM_SECRET: rnd(40),
  // Commerce API (public base = admin domain; /v1 and /admin are routed to it)
  COMMERCE_API_PORT: "4000",
  COMMERCE_API_URL: ADMIN,
  PLATFORM_SECRET_KEY: rnd(48),
  PLATFORM_ADMIN_PASSWORD: rnd(20),
  // Shop
  COMMERCE_STORE_ID: "printpro",
  NEXTAUTH_URL: SHOP,
  NEXTAUTH_SECRET: rnd(40),
  // Keycloak
  KC_DB_PASSWORD: rnd(24),
  KEYCLOAK_ADMIN_USER: "admin",
  KEYCLOAK_ADMIN_PASSWORD: rnd(20),
  KEYCLOAK_ISSUER: `${AUTH}/realms/cbg`,
  KEYCLOAK_SHOP_CLIENT_ID: "cbg-shop",
  KEYCLOAK_SHOP_CLIENT_SECRET: rnd(40),
  KEYCLOAK_ADMIN_CLIENT_ID: "platform-admin",
  KEYCLOAK_ADMIN_CLIENT_SECRET: rnd(40),
};
if (DEV) {
  for (const k of Object.keys(want)) if (k.startsWith("KEYCLOAK_")) delete want[k]; // KC_DB_PASSWORD stays: compose requires it even though DEV never starts Keycloak
  Object.assign(want, {
    PLATFORM_ENV: "development",          // test (mock) payments allowed
    DOMAIN: DEV,
    NODE_IMAGE: "printpro-node-dev",      // never overwrite PROD's image
    MOCK_AUTH: "1",                       // sign in as test users, no Keycloak
    NEXT_PUBLIC_MOCK_AUTH: "1",
    MOCK_AUTH_SECRET: rnd(48),
  });
}
// Filled in by hand later (left empty until then). Applied to Keycloak by up.sh → keycloak-auth.sh.
const optional = {
  // Outgoing mail for Keycloak (verify email, reset password). cPanel mailbox, SSL port 465.
  SMTP_HOST: "server319.web-hosting.com",
  SMTP_PORT: "465",
  SMTP_USER: "noreply@" + DOMAIN,
  SMTP_PASSWORD: "",
  SMTP_FROM: "noreply@" + DOMAIN,
  // Social login — Google Cloud console (OAuth client, Web) and LINE Developers (LINE Login channel)
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  LINE_CHANNEL_ID: "",
  LINE_CHANNEL_SECRET: "",
};
let added = 0;
for (const [k, v] of Object.entries(want)) if (!(k in have) || have[k] === "") { lines.push(`${k}=${v}`); have[k] = v; added++; }
if (!DEV) for (const [k, v] of Object.entries(optional)) if (!(k in have)) { lines.push(`${k}=${v}`); have[k] = v; added++; }
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, lines.filter((l, i) => l !== "" || i === lines.length - 1).join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
console.log(`[env] ${file}: ${added} value(s) added`);

// Keycloak realm for PROD, from the shared template (DEV has no Keycloak)
if (DEV) process.exit(0);
const realm = JSON.parse(fs.readFileSync(path.join(here, "../infra/keycloak/realm-cbg.json"), "utf8"));
realm.sslRequired = "external";
for (const c of realm.clients) {
  if (c.clientId === have.KEYCLOAK_SHOP_CLIENT_ID) {
    Object.assign(c, { secret: have.KEYCLOAK_SHOP_CLIENT_SECRET, redirectUris: [`${have.SHOP_URL}/*`], webOrigins: [have.SHOP_URL], rootUrl: have.SHOP_URL });
    c.attributes = { ...(c.attributes ?? {}), "post.logout.redirect.uris": `${have.SHOP_URL}/*` };
  }
  if (c.clientId === have.KEYCLOAK_ADMIN_CLIENT_ID) {
    Object.assign(c, { secret: have.KEYCLOAK_ADMIN_CLIENT_SECRET, redirectUris: [`${have.COMMERCE_API_URL}/admin/callback`], webOrigins: [have.COMMERCE_API_URL], rootUrl: have.COMMERCE_API_URL });
  }
}
const realmFile = path.join(path.dirname(file), "keycloak/realm-cbg.json");
fs.mkdirSync(path.dirname(realmFile), { recursive: true });
fs.writeFileSync(realmFile, JSON.stringify(realm, null, 2), { mode: 0o644 });
console.log(`[env] ${realmFile} written`);
