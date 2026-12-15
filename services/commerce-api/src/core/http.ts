import http from "node:http";

export type Req = http.IncomingMessage & { params: Record<string, string>; query: URLSearchParams; path: string; cookies: Record<string, string> };
export type Res = http.ServerResponse;
export type Handler = (req: Req, res: Res) => unknown | Promise<unknown>;

export class HttpError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type Route = { method: string; pattern: RegExp; keys: string[]; handler: Handler };
const routes: Route[] = [];

/** Register a route, e.g. route("GET", "/v1/stores/:store/products/:slug", handler). */
export function route(method: string, path: string, handler: Handler) {
  const keys: string[] = [];
  const pattern = new RegExp("^" + path.replace(/\/:(\w+)/g, (_, k) => (keys.push(k), "/([^/]+)")).replace(/\/\*$/, "(?:/.*)?") + "/?$");
  routes.push({ method, pattern, keys, handler });
}

export function json(res: Res, status: number, data: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}

export function html(res: Res, status: number, body: string, headers: Record<string, string | string[]> = {}) {
  res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", ...headers });
  res.end(body);
}

export function redirect(res: Res, to: string, headers: Record<string, string | string[]> = {}) {
  res.writeHead(303, { location: to, ...headers });
  res.end();
}

export async function readBody(req: Req, limit = 1_000_000): Promise<string> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > limit) throw new HttpError(413, "too_large", "Request body too large");
    chunks.push(c as Buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readJson<T>(req: Req): Promise<T> {
  try {
    return JSON.parse((await readBody(req)) || "{}") as T;
  } catch {
    throw new HttpError(400, "bad_json", "Body must be JSON");
  }
}

export async function readForm(req: Req, limit?: number): Promise<Record<string, string>> {
  const form = new URLSearchParams(await readBody(req, limit));
  const out: Record<string, string> = {};
  for (const [k, v] of form) out[k] = k in out ? `${out[k]},${v}` : v;
  return out;
}

const parseCookies = (h = "") =>
  Object.fromEntries(h.split(";").map((p) => p.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));

export function createServer() {
  return http.createServer(async (rawReq, res) => {
    const req = rawReq as Req;
    const url = new URL(req.url ?? "/", "http://local");
    req.path = url.pathname;
    req.query = url.searchParams;
    req.cookies = parseCookies(req.headers.cookie);
    const started = Date.now();
    try {
      const method = req.method === "HEAD" ? "GET" : req.method ?? "GET";
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = r.pattern.exec(req.path);
        if (!m) continue;
        req.params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
        await r.handler(req, res);
        return;
      }
      throw new HttpError(404, "not_found", `No route for ${req.method} ${req.path}`);
    } catch (e) {
      const err = e instanceof HttpError ? e : new HttpError(500, "internal", (e as Error).message);
      if (err.status >= 500) console.error(`[api] ${req.method} ${req.path}:`, e);
      if (!res.headersSent) json(res, err.status, { error: err.code, message: err.message });
    } finally {
      if (!req.path.startsWith("/admin/assets")) console.log(`[api] ${req.method} ${req.path} ${res.statusCode} ${Date.now() - started}ms`);
    }
  });
}
