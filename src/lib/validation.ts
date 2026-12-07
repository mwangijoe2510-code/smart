import type { CustomerDetails } from "@/types/booking";
export type Errors<T> = Partial<Record<keyof T, string>>;

export const normalisePhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.startsWith("254") ? "0" + d.slice(3) : d;
};
export const isPhone = (p: string) => /^\+?[\d\s()-]+$/.test(p.trim()) && (/^0[17]\d{8}$/.test(normalisePhone(p)) || (p.trim().startsWith("+") && p.replace(/\D/g, "").length >= 10 && p.replace(/\D/g, "").length <= 15));
export const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function validateCustomer(c: CustomerDetails): Errors<CustomerDetails> {
  const e: Errors<CustomerDetails> = {};
  if (c.name.trim().length < 2) e.name = "Enter your full name.";
  if (!c.phone.trim()) e.phone = "Enter your phone number.";
  else if (!isPhone(c.phone)) e.phone = "Use a valid number, e.g. 07XX XXX XXX or +254 7XX XXX XXX.";
  if (c.email.trim() && !isEmail(c.email)) e.email = "That email address doesn't look right.";
  if (c.notes.length > 500) e.notes = "Keep notes under 500 characters.";
  return e;
}
/** Returns a wa.me link with a prefilled message, or "" if no valid WhatsApp number is set. */
export function whatsappLink(setting: string, text: string) {
  const m = setting.trim().match(/^https:\/\/wa\.me\/\+?(\d{10,15})\/?$/);
  return m ? `https://wa.me/${m[1]}?text=${encodeURIComponent(text)}` : "";
}
export const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : "");
