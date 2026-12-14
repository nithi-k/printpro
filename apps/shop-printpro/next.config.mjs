import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// One .env at the repo root is shared by the back office, the Commerce API and every shop.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const envFile = path.join(root, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

/** @type {import("next").NextConfig} */
export default {
  reactStrictMode: true,
  trailingSlash: true,
  transpilePackages: ["@cbg/commerce-sdk"],
  outputFileTracingRoot: root,
  async redirects() {
    return [
      { source: "/:lang(th|en)/merch-production/", destination: "/:lang/merch-partner/", permanent: true },
      { source: "/:lang(th|en)/pages/returns-exchanges/", destination: "/:lang/pages/refund-policy/", permanent: true },
    ];
  },
  // Runs as a Node server (npm run build && npm start) so content edits show up without a rebuild.
};
