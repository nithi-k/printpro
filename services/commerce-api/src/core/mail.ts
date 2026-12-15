import tls from "node:tls";
import net from "node:net";
import crypto from "node:crypto";

/**
 * Tiny SMTP client (no dependencies): implicit TLS on 465, STARTTLS otherwise, AUTH LOGIN.
 * Configured from SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD / SMTP_FROM; does nothing when unset.
 */
export type Mail = { to: string | string[]; subject: string; html: string; text?: string; replyTo?: string };

const cfg = () => ({
  host: process.env.SMTP_HOST ?? "", port: Number(process.env.SMTP_PORT || 465),
  user: process.env.SMTP_USER ?? "", pass: process.env.SMTP_PASSWORD ?? "",
  from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
});
export const mailEnabled = () => { const c = cfg(); return Boolean(c.host && c.user && c.pass && c.from); };

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const encWord = (s: string) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);
const wrap = (s: string) => s.replace(/.{1,76}/g, "$&\r\n");
const strip = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|tr|h\d|div)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();

export async function sendMail(m: Mail): Promise<void> {
  const c = cfg();
  if (!mailEnabled()) { console.log(`[mail] not configured — skipped "${m.subject}"`); return; }
  const to = (Array.isArray(m.to) ? m.to : [m.to]).filter(Boolean);
  if (!to.length) return;
  const boundary = "b" + crypto.randomBytes(12).toString("hex");
  const domain = c.from.split("@")[1] || "localhost";
  const msg = [
    `From: ${encWord("PrintPro")} <${c.from}>`, `To: ${to.join(", ")}`, `Subject: ${encWord(m.subject)}`,
    `Date: ${new Date().toUTCString()}`, `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    ...(m.replyTo ? [`Reply-To: ${m.replyTo}`] : []), "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap(b64(m.text ?? strip(m.html))),
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap(b64(m.html)),
    `--${boundary}--`, "",
  ].join("\r\n");
  await smtp(c, to, msg.replace(/\r\n\./g, "\r\n.."));
}

type Sock = net.Socket | tls.TLSSocket;
async function smtp(c: ReturnType<typeof cfg>, to: string[], data: string) {
  let sock: Sock = c.port === 465 ? tls.connect({ host: c.host, port: c.port, servername: c.host }) : net.connect({ host: c.host, port: c.port });
  sock.setTimeout(20_000, () => sock.destroy(new Error("SMTP timeout")));
  let buf = "";
  let waiting: ((line: string) => void) | null = null;
  let failed: ((e: Error) => void) | null = null;
  const attach = (s: Sock) => {
    s.setEncoding("utf8");
    s.on("data", (d: string) => {
      buf += d;
      // a full reply ends with "NNN text\r\n" (no dash after the code)
      const m = buf.match(/(?:^|\r\n)(\d{3}) [^\r\n]*\r\n$/);
      if (m && waiting) { const all = buf; buf = ""; const w = waiting; waiting = null; w(all); }
    });
    s.on("error", (e) => failed?.(e));
  };
  attach(sock);
  const read = () => new Promise<string>((res, rej) => { waiting = res; failed = rej; });
  const cmd = async (line: string | null, ok: number[]) => {
    const p = read();
    if (line !== null) sock.write(line + "\r\n");
    const r = await p;
    const lines = r.trim().split("\r\n");
    const code = Number(lines[lines.length - 1].slice(0, 3));
    if (!ok.includes(code)) throw new Error(`SMTP ${line?.split(" ")[0] ?? "greeting"}: ${r.trim()}`);
    return r;
  };
  try {
    await cmd(null, [220]);
    const host = "printpro";
    await cmd(`EHLO ${host}`, [250]);
    if (c.port !== 465) {
      await cmd("STARTTLS", [220]);
      sock.removeAllListeners("data");
      sock = tls.connect({ socket: sock as net.Socket, servername: c.host });
      attach(sock);
      await new Promise((r) => (sock as tls.TLSSocket).once("secureConnect", r));
      await cmd(`EHLO ${host}`, [250]);
    }
    await cmd("AUTH LOGIN", [334]);
    await cmd(b64(c.user), [334]);
    await cmd(b64(c.pass), [235]);
    await cmd(`MAIL FROM:<${c.from}>`, [250]);
    for (const t of to) await cmd(`RCPT TO:<${t}>`, [250, 251]);
    await cmd("DATA", [354]);
    await cmd(data + "\r\n.", [250]);
    await cmd("QUIT", [221]).catch(() => {});
  } finally {
    sock.end();
  }
}
