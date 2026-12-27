import crypto from "node:crypto";
import { config, keycloakEnabled, mockAuthEnabled } from "./config.ts";
import { HttpError, type Req } from "./http.ts";

/**
 * Keycloak (OpenID Connect) — one identity for staff and customers across every store.
 * Verifies RS256 access tokens against the realm's public keys (JWKS). No external libraries.
 */
export type Identity = { sub: string; email: string; name: string; roles: string[] };

type Jwk = { kid: string; kty: string; n: string; e: string; alg?: string; use?: string };
let jwks: { keys: Jwk[]; at: number } | null = null;

async function keys(force = false): Promise<Jwk[]> {
  if (!force && jwks && Date.now() - jwks.at < 3600_000) return jwks.keys;
  const res = await fetch(`${config.keycloak.issuer}/protocol/openid-connect/certs`);
  if (!res.ok) throw new Error(`Keycloak JWKS ${res.status}`);
  jwks = { keys: ((await res.json()) as { keys: Jwk[] }).keys, at: Date.now() };
  return jwks.keys;
}

const b64json = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8"));

export async function verifyToken(token: string): Promise<Identity> {
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) throw new HttpError(401, "invalid_token", "Malformed token");
  const header = b64json(h) as { kid: string; alg: string };
  if (header.alg !== "RS256") throw new HttpError(401, "invalid_token", "Unsupported algorithm");
  let jwk = (await keys()).find((k) => k.kid === header.kid);
  if (!jwk) jwk = (await keys(true)).find((k) => k.kid === header.kid);
  if (!jwk) throw new HttpError(401, "invalid_token", "Unknown signing key");
  const ok = crypto.verify("RSA-SHA256", Buffer.from(`${h}.${p}`), crypto.createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(s, "base64url"));
  if (!ok) throw new HttpError(401, "invalid_token", "Bad signature");
  const c = b64json(p) as Record<string, unknown> & { realm_access?: { roles?: string[] } };
  if (c.iss !== config.keycloak.issuer) throw new HttpError(401, "invalid_token", "Wrong issuer");
  if (typeof c.exp !== "number" || c.exp * 1000 < Date.now()) throw new HttpError(401, "token_expired", "Token expired");
  return {
    sub: String(c.sub),
    email: c.email_verified === false ? "" : String(c.email ?? ""),
    name: String(c.name ?? c.preferred_username ?? ""),
    roles: c.realm_access?.roles ?? [],
  };
}

/** DEV only: HS256 token signed by the storefront for a mock user (MOCK_AUTH_SECRET). */
export function verifyMockToken(token: string): Identity {
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) throw new HttpError(401, "invalid_token", "Malformed token");
  const want = crypto.createHmac("sha256", config.mockAuth).update(`${h}.${p}`).digest("base64url");
  if (want.length !== s.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(s))) throw new HttpError(401, "invalid_token", "Bad signature");
  const c = b64json(p) as Record<string, unknown> & { roles?: string[] };
  if (c.iss !== "mock") throw new HttpError(401, "invalid_token", "Wrong issuer");
  if (typeof c.exp !== "number" || c.exp * 1000 < Date.now()) throw new HttpError(401, "token_expired", "Token expired");
  return { sub: String(c.sub), email: String(c.email ?? ""), name: String(c.name ?? ""), roles: c.roles ?? [] };
}

/** Customer identity from `Authorization: Bearer …` — null for guests. */
export async function optionalCustomer(req: Req): Promise<Identity | null> {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer ")) return null;
  if (mockAuthEnabled()) return verifyMockToken(h.slice(7));
  if (!keycloakEnabled()) return null;
  return verifyToken(h.slice(7));
}

export async function requireCustomer(req: Req): Promise<Identity> {
  const id = await optionalCustomer(req);
  if (!id) throw new HttpError(401, "login_required", "Please log in");
  return id;
}

/* ---------- Keycloak login for the admin pages (authorization-code flow) ---------- */
export function adminLoginUrl(state: string) {
  const u = new URL(`${config.keycloak.issuer}/protocol/openid-connect/auth`);
  u.searchParams.set("client_id", config.keycloak.adminClientId);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", "openid email profile");
  u.searchParams.set("redirect_uri", `${config.publicUrl}/admin/callback`);
  u.searchParams.set("state", state);
  return u.toString();
}

export async function adminExchangeCode(code: string): Promise<Identity> {
  const res = await fetch(`${config.keycloak.issuer}/protocol/openid-connect/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code", code, redirect_uri: `${config.publicUrl}/admin/callback`,
      client_id: config.keycloak.adminClientId, client_secret: config.keycloak.adminClientSecret,
    }),
  });
  if (!res.ok) throw new HttpError(401, "login_failed", "Keycloak login failed");
  const { access_token } = (await res.json()) as { access_token: string };
  return verifyToken(access_token);
}
