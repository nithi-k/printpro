#!/usr/bin/env node
/**
 * Start everything for local development in one window:
 *   back office (WordPress + WooCommerce)  http://localhost:8080/wp-admin
 *   Commerce API + platform admin          http://localhost:4000/admin
 *   PrintPro shop                          http://localhost:3000
 * Ctrl+C stops all three.
 *
 * Skip a part:  npm run dev -- --no-backend   (e.g. WordPress already running elsewhere)
 */
import { spawn } from "node:child_process";
import { ensureEnv, root } from "./env.mjs";

const env = ensureEnv();
const skip = new Set(process.argv.slice(2).filter((a) => a.startsWith("--no-")).map((a) => a.slice(5)));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const parts = [
  { name: "backend", color: 35, cmd: npm, args: ["run", "backend"] },
  { name: "api", color: 36, cmd: npm, args: ["run", "dev", "-w", "@cbg/commerce-api"] },
  { name: "shop", color: 32, cmd: npm, args: ["run", "dev", "-w", "@cbg/shop-printpro"] },
].filter((p) => !skip.has(p.name));

const children = [];
let stopping = false;

for (const p of parts) {
  const child = spawn(p.cmd, p.args, {
    cwd: root, env: { ...process.env, FORCE_COLOR: "1" }, stdio: ["ignore", "pipe", "pipe"],
    detached: process.platform !== "win32", // own process group, so stopping it stops npm + node + workers
  });
  const tag = `\x1b[${p.color}m[${p.name.padEnd(7)}]\x1b[0m `;
  const pipe = (stream, out) => {
    let buf = "";
    stream.on("data", (d) => {
      buf += d;
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const l of lines) out.write(tag + l + "\n");
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    if (!stopping) {
      console.log(`${tag}stopped (code ${code}). Stopping the others…`);
      stopAll(code ?? 1);
    }
  });
  children.push(child);
}

console.log(`
  ┌───────────────────────────────────────────────────────────────┐
    Shop (PrintPro)       http://localhost:3000
    Platform admin        ${env.COMMERCE_API_URL}/admin   password: ${env.PLATFORM_ADMIN_PASSWORD}
    WordPress back office ${env.WP_URL}/wp-admin   ${env.ADMIN_USER} / ${env.ADMIN_PASSWORD}
    Stop everything       Ctrl+C
  └───────────────────────────────────────────────────────────────┘
`);

function signal(c, sig) {
  try {
    if (process.platform === "win32") c.kill(sig);
    else process.kill(-c.pid, sig); // whole group
  } catch { /* already gone */ }
}

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const c of children) signal(c, "SIGINT");
  const t = setInterval(() => {
    if (children.every((c) => c.exitCode !== null || c.signalCode !== null)) process.exit(code);
  }, 200);
  setTimeout(() => {
    clearInterval(t);
    for (const c of children) signal(c, "SIGKILL");
    process.exit(code);
  }, 6000);
}
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => stopAll(0));
