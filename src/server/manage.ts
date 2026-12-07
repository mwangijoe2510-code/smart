import { timingSafeEqual } from "node:crypto";
import { minutesUntil } from "@/lib/time";
import type { Booking } from "@/types/booking";

/** Customers may change or cancel until this long before the appointment. */
export const CHANGE_CUTOFF_MINUTES = 120;

export function tokenMatches(b: Booking, token: string) {
  const a = Buffer.from(b.manageToken ?? ""), c = Buffer.from(token);
  return a.length > 0 && a.length === c.length && timingSafeEqual(a, c);
}
export function changeStatus(b: Booking): { ok: boolean; reason: string } {
  if (b.status === "cancelled") return { ok: false, reason: "This booking has already been cancelled." };
  if (b.status === "completed") return { ok: false, reason: "This appointment has already taken place." };
  if (minutesUntil(b.date, b.time) < CHANGE_CUTOFF_MINUTES) return { ok: false, reason: `It is too close to the appointment time to change it online. Please call the shop.` };
  return { ok: true, reason: "" };
}
/** The only booking details that go to the customer's link page. */
export const publicView = (b: Booking) => ({ id: b.id, reference: b.reference, status: b.status, lines: b.lines.map((l) => ({ name: l.name })), date: b.date, time: b.time, durationMinutes: b.durationMinutes, barberId: b.barberId, barberName: b.barberName, total: b.total, startingPrice: b.lines.some((l) => l.startingPrice), firstName: b.customer.name.split(" ")[0] });
