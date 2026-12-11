#!/usr/bin/env node
/**
 * PrintPro back office on this computer — no Docker needed.
 * Runs WordPress + WooCommerce + Omise with WordPress Playground (PHP + SQLite inside Node.js).
 *
 *   npm run backend      → http://localhost:8080/wp-admin
 *
 * First run: downloads WordPress, WooCommerce and Omise, then adds the PrintPro demo content.
 * Later runs: reuse the saved site in .wp-local/ (your products, orders and edits stay).
 * Start over: delete the .wp-local folder (repo root).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ensureEnv, root } from "../../../scripts/env.mjs";

const wpDir = path.join(root, "backoffice/wordpress");
const site = path.join(root, ".wp-local");
const want = ensureEnv();
const PORT = Number(new URL(want.WP_URL).port || 8080);
const WP = want.WP_URL;
const FRONT = process.env.FRONTEND_URL || "http://localhost:3000";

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
  `--mount=${path.join(wpDir, "mu-plugins")}:/wordpress/wp-content/mu-plugins`,
  "--define", "WP_ENVIRONMENT_TYPE", "local", // enables application passwords over http
  "--define", "PRINTPRO_PLATFORM_SECRET", want.WP_PLATFORM_SECRET,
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
    `--mount=${path.join(wpDir, "seed")}:/seed`,
    `--mount=${path.join(root, "apps/shop-printpro/public/images")}:/seed-images`,
    `--blueprint=${bp}`
  );
  console.log("First run: installing WordPress + WooCommerce and the PrintPro content (a few minutes)…");
}

console.log(`
  PrintPro back office  ${WP}/wp-admin
  Admin login           ${want.ADMIN_USER} / ${want.ADMIN_PASSWORD}
  Team login            ${want.TEAM_USER} / ${want.TEAM_PASSWORD}   (Shop manager)
  Everything at once    npm run dev  (back office + Commerce API + shop)
  Stop                  Ctrl+C
`);

const child = spawn(cli, args, { cwd: root, stdio: "inherit", env: { ...process.env, PRINTPRO_TEAM_USER: want.TEAM_USER } });
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
