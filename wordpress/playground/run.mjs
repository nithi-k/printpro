#!/usr/bin/env node
/**
 * PrintPro back office on this computer — no Docker needed.
 * Runs WordPress + WooCommerce + Omise with WordPress Playground (PHP + SQLite inside Node.js).
 *
 *   npm run backend      → http://localhost:8080/wp-admin
 *
 * First run: downloads WordPress, WooCommerce and Omise, then adds the PrintPro demo content.
 * Later runs: reuse the saved site in .wp-local/ (your products, orders and edits stay).
 * Start over: delete the .wp-local folder.
 */
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const site = path.join(root, ".wp-local");
const envFile = path.join(root, ".env");
const PORT = Number(process.env.WP_PORT || 8080);
const WP = `http://localhost:${PORT}`;
const FRONT = process.env.FRONTEND_URL || "http://localhost:3000";

/* ---------- .env (shared with the Next.js shop) ---------- */
const rnd = (n) => crypto.randomBytes(n).toString("base64url").slice(0, n);
const lines = fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf8").split("\n") : ["# PrintPro local settings (not committed)"];
const env = Object.fromEntries(lines.filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const want = {
  WP_URL: WP,
  NEXT_PUBLIC_WP_URL: WP,
  REVALIDATE_SECRET: env.REVALIDATE_SECRET && env.REVALIDATE_SECRET !== "change-me-local-secret" ? env.REVALIDATE_SECRET : rnd(32),
  ADMIN_USER: env.ADMIN_USER || "admin",
  ADMIN_PASSWORD: env.ADMIN_PASSWORD || rnd(16),
  TEAM_USER: env.TEAM_USER || "printpro-team",
  TEAM_PASSWORD: env.TEAM_PASSWORD || rnd(16),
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

/* ---------- Playground command ---------- */
const cli = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "wp-playground-cli.cmd" : "wp-playground-cli");
if (!fs.existsSync(cli)) {
  console.error("WordPress Playground is not installed yet. Run: npm install");
  process.exit(1);
}

fs.mkdirSync(site, { recursive: true });
const installed = fs.existsSync(path.join(site, "wp-config.php"));

const args = [
  "server",
  `--port=${PORT}`,
  `--site-url=${WP}`,
  `--mount-before-install=${site}:/wordpress`,
  `--mount=${path.join(root, "wordpress/mu-plugins")}:/wordpress/wp-content/mu-plugins`,
  "--define", "PRINTPRO_FRONTEND_URL", FRONT,
  "--define", "PRINTPRO_REVALIDATE_URL", FRONT,
  "--define", "PRINTPRO_REVALIDATE_SECRET", want.REVALIDATE_SECRET,
];

if (installed) {
  args.push("--wordpress-install-mode=do-not-attempt-installing");
} else {
  const blueprint = {
    landingPage: "/wp-admin/",
    features: { networking: true },
    steps: [
      { step: "installPlugin", pluginData: { resource: "wordpress.org/plugins", slug: "woocommerce" }, options: { activate: true } },
      { step: "installPlugin", pluginData: { resource: "wordpress.org/plugins", slug: "omise" }, options: { activate: true } },
      { step: "setSiteOptions", options: { permalink_structure: "/%postname%/", timezone_string: "Asia/Bangkok", blogname: "PrintPro" } },
      {
        step: "runPHP",
        code: [
          "<?php",
          `define('PP_ADMIN_USER', ${JSON.stringify(want.ADMIN_USER)});`,
          `define('PP_ADMIN_PASSWORD', ${JSON.stringify(want.ADMIN_PASSWORD)});`,
          `define('PP_TEAM_USER', ${JSON.stringify(want.TEAM_USER)});`,
          `define('PP_TEAM_PASSWORD', ${JSON.stringify(want.TEAM_PASSWORD)});`,
          "require '/seed/playground-setup.php';",
        ].join("\n"),
      },
    ],
  };
  const bp = path.join(os.tmpdir(), `printpro-blueprint-${process.pid}.json`);
  fs.writeFileSync(bp, JSON.stringify(blueprint, null, 2));
  args.push(
    `--mount=${path.join(root, "wordpress/seed")}:/seed`,
    `--mount=${path.join(root, "public/images")}:/seed-images`,
    `--blueprint=${bp}`
  );
  console.log("First run: installing WordPress + WooCommerce + Omise and the PrintPro content (a few minutes)…");
}

console.log(`
  PrintPro back office  ${WP}/wp-admin
  Admin login           ${want.ADMIN_USER} / ${want.ADMIN_PASSWORD}
  Team login            ${want.TEAM_USER} / ${want.TEAM_PASSWORD}   (Shop manager)
  Shop (other window)   npm run dev → ${FRONT}
  Stop                  Ctrl+C
`);

const child = spawn(cli, args, { cwd: root, stdio: "inherit", env: { ...process.env, PRINTPRO_TEAM_USER: want.TEAM_USER } });
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
