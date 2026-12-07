import { addDays, nairobiNow } from "@/lib/time";
import { bookingsCol, getSettings } from "./data";
import { manageLink, reminderToCustomer } from "./emails";
import { baseUrl } from "./http";
import { sendMail } from "./mail";
import { sendSms, smsConfigured } from "./sms";

/** Day-before reminders: email (if the customer gave one) and SMS (if Africa's Talking is set up). */
export async function runReminders() {
  const tomorrow = addDays(nairobiNow().date, 1), settings = await getSettings(), base = baseUrl();
  const due = (await bookingsCol.list()).filter((b) => b.date === tomorrow && (b.status === "pending" || b.status === "confirmed") && !b.reminderSentAt);
  const out = { date: tomorrow, due: due.length, emailed: 0, texted: 0, skipped: 0, failed: 0 };
  for (const b of due) {
    const r = reminderToCustomer(b, settings, manageLink(base, b));
    let ok = false, tried = false;
    if (b.customer.email) { tried = true; const m = await sendMail({ to: [b.customer.email], subject: r.subject, text: r.text, html: r.html }); if (m.sent) { out.emailed++; ok = true; } }
    if (smsConfigured()) { tried = true; const m = await sendSms(b.customer.phone, r.sms); if (m.sent) { out.texted++; ok = true; } }
    if (ok) await bookingsCol.update(b.id, { reminderSentAt: new Date().toISOString() });
    else if (tried) out.failed++; else out.skipped++;
  }
  return out;
}
