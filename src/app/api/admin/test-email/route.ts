import { requireAdmin } from "@/server/auth";
import { handle, HttpError, json } from "@/server/http";
import { mailConfig, sendMail } from "@/server/mail";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  await requireAdmin(req);
  const c = mailConfig();
  if (!c.ready) throw new HttpError(400, "Email is not set up yet. Add NOTIFY_EMAIL and the mail settings on the server.");
  const r = await sendMail({ to: [...c.to], subject: "Test email from your Smart B website", text: "If you can read this, booking alerts will reach this inbox." });
  if (!r.sent) throw new HttpError(502, `The test email failed: ${r.error}`);
  return json({ ok: true });
});
