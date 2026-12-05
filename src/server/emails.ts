import { formatDate, formatTime } from "@/lib/time";
import { durationLabel, ksh } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types/booking";
import type { SiteSettings } from "@/types/content";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const line = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 120);
const whenOf = (b: Booking) => `${formatDate(b.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} at ${formatTime(b.time)} (East Africa Time)`;
const totalOf = (b: Booking) => `${b.lines.some((l) => l.startingPrice) ? "From " : ""}${ksh(b.total)}`;
const table = (rows: [string, string][]) => `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#111"><strong>${esc(v).replace(/\n/g, "<br>")}</strong></td></tr>`).join("")}</table>`;
const wrap = (title: string, body: string, footer = "") => `<div style="font-family:Arial,sans-serif;max-width:560px"><div style="background:#0a0a0a;color:#fff;padding:14px 18px;border-bottom:4px solid #d50000;font-size:18px;letter-spacing:1px"><strong>SMART B</strong> HAIR CLINIC</div><div style="padding:18px"><h2 style="margin:0 0 14px;font-size:18px;color:#111">${esc(title)}</h2>${body}${footer}</div></div>`;

/** Calendar entry (Nairobi is UTC+3 all year) so the shop can add the booking to a phone calendar. */
export function bookingIcs(b: Booking) {
  const [y, mo, d] = b.date.split("-").map(Number), [h, mi] = b.time.split(":").map(Number);
  const fmt = (t: number) => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = Date.UTC(y, mo - 1, d, h - 3, mi), end = start + b.durationMinutes * 60_000;
  const esc2 = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SMART B HAIR CLINIC//Booking//EN", "BEGIN:VEVENT", `UID:${b.id}@smartbhairclinic`, `DTSTAMP:${fmt(Date.now())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${esc2(`${b.customer.name}: ${b.lines.map((l) => l.name).join(", ")}`)}`, `DESCRIPTION:${esc2(`Ref ${b.reference}\nPhone ${b.customer.phone}\nBarber ${b.barberName}`)}`, "STATUS:TENTATIVE", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

export function bookingToShop(b: Booking, adminUrl: string) {
  const rows: [string, string][] = [["Reference", b.reference], ["Customer", b.customer.name], ["Phone", b.customer.phone], ["Email", b.customer.email || "not given"], ["Services", b.lines.map((l) => `${l.name} (${l.startingPrice ? "from " : ""}${ksh(l.price)})`).join("\n")], ["Estimated total", totalOf(b)], ["Barber", b.requestedAny ? `${b.barberName} (customer chose any available)` : b.barberName], ["When", `${whenOf(b)}\nabout ${durationLabel(b.durationMinutes)}`], ["Notes", b.customer.notes || "none"]];
  return {
    subject: line(`New booking request ${b.reference}: ${b.customer.name}, ${formatDate(b.date, { weekday: "short", day: "numeric", month: "short" })} ${formatTime(b.time)}`),
    text: `New booking request from the website\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nStatus: PENDING. Call or email the customer to confirm, then mark it Confirmed:\n${adminUrl}\n\nReply to this email to write to the customer${b.customer.email ? "" : " (they gave no email, so please phone them)"}.`,
    html: wrap("New booking request", table(rows), `<p style="font-size:14px;color:#111">Status: <strong>Pending</strong>. Call or email the customer to confirm, then mark it Confirmed in the <a href="${esc(adminUrl)}">admin area</a>.</p>`),
  };
}
export const manageLink = (base: string, b: Booking) => `${base}/booking/manage?ref=${encodeURIComponent(b.reference)}&t=${encodeURIComponent(b.manageToken ?? "")}`;
const manageHtml = (url: string) => `<p style="margin:14px 0"><a href="${esc(url)}" style="background:#d50000;color:#fff;padding:10px 16px;text-decoration:none;font-weight:bold;font-family:Arial,sans-serif;font-size:14px">Change or cancel my booking</a></p>`;

export function bookingToCustomer(b: Booking, s: SiteSettings, manageUrl: string) {
  const who = b.customer.name.split(" ")[0];
  const rows: [string, string][] = [["Reference", b.reference], ["Services", b.lines.map((l) => l.name).join(", ")], ["Barber", b.barberName], ["When", whenOf(b)], ["Estimated total", totalOf(b)]];
  const note = `This is not a confirmation yet. The shop will confirm your time by phone or email.${s.phone ? ` To change or cancel, call ${s.phone}.` : ""}`;
  return {
    subject: line(`We received your booking request ${b.reference}`),
    text: `Hello ${who},\n\nThank you for booking with ${s.businessName}. We have received your request.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${note}\n\nNeed to change or cancel? ${manageUrl}\n\n${s.location}`,
    html: wrap(`Thank you, ${who}. We received your request`, table(rows), `<p style="font-size:14px;color:#111">${esc(note)}</p>${manageHtml(manageUrl)}<p style="font-size:13px;color:#666">${esc(s.location)}</p>`),
  };
}
export function statusToCustomer(b: Booking, status: BookingStatus, s: SiteSettings) {
  const who = b.customer.name.split(" ")[0], ok = status === "confirmed";
  const rows: [string, string][] = [["Reference", b.reference], ["Services", b.lines.map((l) => l.name).join(", ")], ["Barber", b.barberName], ["When", whenOf(b)]];
  const msg = ok ? `Your appointment is confirmed. We look forward to seeing you at ${s.location}.` : `Your appointment has been cancelled.${s.phone ? ` To rebook, call ${s.phone} or book again on our website.` : " You are welcome to book again on our website."}`;
  return {
    subject: line(ok ? `Appointment confirmed ${b.reference}` : `Appointment cancelled ${b.reference}`),
    text: `Hello ${who},\n\n${msg}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${s.businessName}`,
    html: wrap(ok ? "Appointment confirmed" : "Appointment cancelled", `<p style="font-size:14px;color:#111">Hello ${esc(who)}, ${esc(msg)}</p>${table(rows)}`),
  };
}
export function contactToShop(m: { name: string; phone: string; email: string; message: string }) {
  const rows: [string, string][] = [["Name", m.name], ["Phone", m.phone || "not given"], ["Email", m.email || "not given"]];
  return {
    subject: line(`Website message from ${m.name}`),
    text: `New message from the website contact form\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${m.message}\n`,
    html: wrap("New website message", table(rows), `<p style="font-size:14px;color:#111;white-space:pre-wrap">${esc(m.message)}</p>`),
  };
}

export function reminderToCustomer(b: Booking, s: SiteSettings, manageUrl: string) {
  const who = b.customer.name.split(" ")[0];
  const rows: [string, string][] = [["Reference", b.reference], ["Services", b.lines.map((l) => l.name).join(", ")], ["Barber", b.barberName], ["When", whenOf(b)]];
  return {
    subject: line(`Reminder: your appointment tomorrow at ${formatTime(b.time)}`),
    sms: `${s.businessName}: reminder, your appointment is tomorrow at ${formatTime(b.time)} (ref ${b.reference}). Change or cancel: ${manageUrl}`,
    text: `Hello ${who},\n\nA reminder that your appointment at ${s.businessName} is tomorrow.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nCan't make it? Change or cancel here: ${manageUrl}\n\n${s.location}`,
    html: wrap("See you tomorrow", `<p style="font-size:14px;color:#111">Hello ${esc(who)}, a reminder that your appointment is tomorrow.</p>${table(rows)}${manageHtml(manageUrl)}`, `<p style="font-size:13px;color:#666">${esc(s.location)}</p>`),
  };
}

/** Sent to the shop and the customer when the customer cancels or moves a booking from their link. */
export function changeEmails(b: Booking, kind: "cancelled" | "rescheduled", s: SiteSettings, adminUrl: string, manageUrl: string) {
  const rows: [string, string][] = [["Reference", b.reference], ["Customer", b.customer.name], ["Phone", b.customer.phone], ["Services", b.lines.map((l) => l.name).join(", ")], ["Barber", b.barberName], [kind === "cancelled" ? "Was booked for" : "New time", whenOf(b)]];
  const head = kind === "cancelled" ? `Booking cancelled by customer ${b.reference}` : `Booking moved by customer ${b.reference}`;
  const who = b.customer.name.split(" ")[0];
  const cMsg = kind === "cancelled" ? "Your booking has been cancelled. You are welcome to book again any time." : "Your booking has been moved. The shop will confirm the new time by phone or email.";
  return {
    shop: { subject: line(head), text: `${head}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${kind === "rescheduled" ? "Status is Pending again: please confirm it.\n" : ""}${adminUrl}`, html: wrap(head, table(rows), `<p style="font-size:14px"><a href="${esc(adminUrl)}">Open the admin area</a></p>`) },
    customer: { subject: line(kind === "cancelled" ? `Booking cancelled ${b.reference}` : `Booking moved ${b.reference}`), text: `Hello ${who},\n\n${cMsg}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${kind === "rescheduled" ? `\nChange again: ${manageUrl}\n` : ""}\n${s.businessName}`, html: wrap(kind === "cancelled" ? "Booking cancelled" : "Booking moved", `<p style="font-size:14px;color:#111">Hello ${esc(who)}, ${esc(cMsg)}</p>${table(rows)}${kind === "rescheduled" ? manageHtml(manageUrl) : ""}`) },
  };
}
