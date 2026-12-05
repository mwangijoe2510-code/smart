import { barberSlots } from "@/lib/availability";
import { bookingsCol, barbersCol, getSettings } from "@/server/data";
import { changeEmails, manageLink } from "@/server/emails";
import { baseUrl, clientIp, handle, HttpError, json, rateLimit, readJson, sameOrigin, str } from "@/server/http";
import { changeStatus, publicView, tokenMatches } from "@/server/manage";
import { mailConfig, sendMail } from "@/server/mail";

export const dynamic = "force-dynamic";
/** The customer's private link: view, cancel or move their own booking (reference + secret token). */
export const POST = handle(async (req) => {
  sameOrigin(req);
  rateLimit(`manage:${clientIp(req)}`, 40, 10 * 60_000);
  const b = await readJson(req, 5_000);
  const ref = str(b.ref, 20).toUpperCase(), token = str(b.token, 80), action = str(b.action, 12);
  const notFound = new HttpError(404, "We couldn't find that booking. Check the link in your email.");

  if (action === "view") {
    const bk = (await bookingsCol.list()).find((x) => x.reference === ref);
    if (!bk || !tokenMatches(bk, token)) throw notFound;
    const c = changeStatus(bk);
    return json({ booking: publicView(bk), canChange: c.ok, reason: c.reason });
  }
  if (action !== "cancel" && action !== "reschedule") throw new HttpError(400, "Unknown action.");
  const date = str(b.date, 10), time = str(b.time, 5);
  const settings = await getSettings(), base = baseUrl(req);

  const updated = await bookingsCol.tx(async (tx) => {
    const all = await tx.list(), bk = all.find((x) => x.reference === ref);
    if (!bk || !tokenMatches(bk, token)) throw notFound;
    const c = changeStatus(bk);
    if (!c.ok) throw new HttpError(409, c.reason);
    if (action === "cancel") return tx.update(bk.id, { status: "cancelled" });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new HttpError(400, "Pick a new date and time.");
    const barber = (await barbersCol.list()).find((x) => x.id === bk.barberId);
    const others = all.filter((x) => x.id !== bk.id);
    if (!barber || !barber.active || !barber.available || !barberSlots(barber, date, bk.durationMinutes, others, settings.shopHours).includes(time)) throw new HttpError(409, "That time is not available. Please pick another.");
    return tx.update(bk.id, { date, time, status: "pending", reminderSentAt: undefined });
  });

  const mails = changeEmails(updated, action === "cancel" ? "cancelled" : "rescheduled", settings, `${base}/admin/appointments`, manageLink(base, updated));
  const cfg = mailConfig();
  await sendMail({ to: [...cfg.to], ...mails.shop, replyTo: updated.customer.email || undefined });
  if (updated.customer.email) await sendMail({ to: [updated.customer.email], ...mails.customer });
  return json({ booking: publicView(updated), canChange: false, reason: "" });
});
