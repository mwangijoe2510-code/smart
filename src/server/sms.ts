import { kenyaPhone } from "@/lib/phone";

/** Africa's Talking SMS. Set AT_USERNAME and AT_API_KEY (AT_SENDER_ID optional; AT_BASE_URL for their sandbox). */
export const smsConfigured = () => Boolean(process.env.AT_USERNAME && process.env.AT_API_KEY);

export async function sendSms(to: string, message: string): Promise<{ sent: boolean; error?: string }> {
  const phone = kenyaPhone(to);
  if (!smsConfigured()) return { sent: false, error: "SMS is not set up." };
  if (!phone) return { sent: false, error: "Not a Kenyan mobile number." };
  try {
    const body = new URLSearchParams({ username: process.env.AT_USERNAME!, to: phone, message });
    if (process.env.AT_SENDER_ID) body.set("from", process.env.AT_SENDER_ID);
    const r = await fetch(`${process.env.AT_BASE_URL || "https://api.africastalking.com"}/version1/messaging`, { method: "POST", headers: { apiKey: process.env.AT_API_KEY!, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body });
    const j = (await r.json().catch(() => ({}))) as { SMSMessageData?: { Recipients?: { statusCode?: number; status?: string }[] } };
    const rec = j.SMSMessageData?.Recipients?.[0];
    if (!r.ok || !rec || (rec.statusCode ?? 0) >= 400) throw new Error(rec?.status || `Africa's Talking said ${r.status}`);
    return { sent: true };
  } catch (e) { console.error("[sms]", e); return { sent: false, error: e instanceof Error ? e.message : "SMS failed." }; }
}
