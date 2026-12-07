import nodemailer, { type Transporter } from "nodemailer";

const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export interface Mail { to: string[]; subject: string; text: string; html?: string; replyTo?: string; ics?: string }

/** Where shop notifications go (NOTIFY_EMAIL) and how they are sent (SMTP, or Resend). */
export function mailConfig() {
  const to = (process.env.NOTIFY_EMAIL ?? "").split(/[,;]/).map((s) => s.trim()).filter(isEmail);
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "";
  const via = process.env.SMTP_HOST && from ? "smtp" : process.env.RESEND_API_KEY && process.env.MAIL_FROM ? "resend" : null;
  return { to, from, via, ready: Boolean(to.length && via) } as const;
}

const g = globalThis as { __smartbMail?: Transporter };
function transport() {
  if (g.__smartbMail) return g.__smartbMail;
  const port = Number(process.env.SMTP_PORT || 587);
  return (g.__smartbMail = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465 || process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER && process.env.SMTP_PASS ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
  }));
}

export async function sendMail(m: Mail): Promise<{ sent: boolean; error?: string }> {
  const cfg = mailConfig();
  if (!cfg.via) return { sent: false, error: "Email is not set up on the server." };
  if (!m.to.length) return { sent: false, error: "No recipient address is set." };
  try {
    if (cfg.via === "smtp") await transport().sendMail({ from: cfg.from, to: m.to, subject: m.subject, text: m.text, html: m.html, replyTo: m.replyTo, icalEvent: m.ics ? { method: "PUBLISH", content: m.ics } : undefined });
    else {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: cfg.from, to: m.to, subject: m.subject, text: m.text, html: m.html, reply_to: m.replyTo, attachments: m.ics ? [{ filename: "booking.ics", content: Buffer.from(m.ics).toString("base64") }] : undefined }) });
      if (!r.ok) throw new Error(`Resend said ${r.status}: ${(await r.text()).slice(0, 200)}`);
    }
    return { sent: true };
  } catch (e) {
    console.error("[mail]", e);
    return { sent: false, error: e instanceof Error ? e.message : "Sending failed." };
  }
}
