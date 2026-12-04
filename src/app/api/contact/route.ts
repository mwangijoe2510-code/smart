import { isEmail, isPhone } from "@/lib/validation";
import { uid } from "@/lib/utils";
import { messagesCol } from "@/server/data";
import { contactToShop } from "@/server/emails";
import { clientIp, handle, HttpError, json, rateLimit, readJson, sameOrigin, str } from "@/server/http";
import { mailConfig, sendMail } from "@/server/mail";

export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  sameOrigin(req);
  rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000);
  const b = await readJson(req, 20_000);
  if (str(b.website, 100)) return json({ ok: true }, 201);
  const m = { name: str(b.name, 80), phone: str(b.phone, 30), email: str(b.email, 120), message: str(b.message, 2000) };
  if (m.name.length < 2) throw new HttpError(400, "Enter your name.");
  if (m.message.length < 5) throw new HttpError(400, "Write a short message.");
  if (!m.phone && !m.email) throw new HttpError(400, "Add a phone number or email so we can reply.");
  if (m.phone && !isPhone(m.phone)) throw new HttpError(400, "That phone number doesn't look right.");
  if (m.email && !isEmail(m.email)) throw new HttpError(400, "That email address doesn't look right.");
  await messagesCol.create({ id: uid(), ...m, createdAt: new Date().toISOString() });
  const mail = contactToShop(m);
  const r = await sendMail({ to: [...mailConfig().to], ...mail, replyTo: m.email || undefined });
  return json({ ok: true, emailed: r.sent }, 201);
});
