/** Kenyan mobile number to international form "+2547XXXXXXXX", or "" if it isn't one. */
export function kenyaPhone(raw: string) {
  const d = raw.replace(/[^\d+]/g, "").replace(/^\+/, "");
  const n = d.startsWith("254") ? d : d.startsWith("0") ? `254${d.slice(1)}` : d.length === 9 ? `254${d}` : d;
  return /^254[17]\d{8}$/.test(n) ? `+${n}` : "";
}
