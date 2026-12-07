import type { Barber } from "@/types/barber";
import type { BusySlot } from "@/types/booking";
import { DEFAULT_SHOP_HOURS, type ShopHours } from "./shop-hours";
import { addDays, formatDate, formatTime, fromMinutes, nairobiNow, toMinutes, weekday } from "./time";

export const SLOT_STEP = 30;
export const LEAD_MINUTES = 30;
export const BOOKING_WINDOW_DAYS = 60;

export const canPerform = (b: Barber, serviceIds: string[]) => b.active && b.available && serviceIds.every((id) => b.serviceIds.includes(id));
export const overlaps = (aStart: number, aLen: number, bStart: number, bLen: number) => aStart < bStart + bLen && bStart < aStart + aLen;

export function isBarberFree(barber: Barber, date: string, start: number, duration: number, bookings: BusySlot[], ignoreId?: string) {
  return !bookings.some((k) => k.id !== ignoreId && k.status !== "cancelled" && k.barberId === barber.id && k.date === date && overlaps(start, duration, toMinutes(k.time), k.durationMinutes));
}

export function barberSlots(barber: Barber, date: string, duration: number, bookings: BusySlot[], shop: ShopHours = DEFAULT_SHOP_HOURS, now = nairobiNow()): string[] {
  if (duration <= 0 || date < now.date || date > addDays(now.date, BOOKING_WINDOW_DAYS)) return [];
  if (!barber.workingDays.includes(weekday(date)) || barber.timeOff.includes(date)) return [];
  const day = shop[weekday(date)];
  if (!day) return []; // the shop is closed that day
  const out: string[] = [];
  const end = Math.min(toMinutes(barber.hours.end), toMinutes(day.close));
  for (let t = Math.max(toMinutes(barber.hours.start), toMinutes(day.open)); t + duration <= end; t += SLOT_STEP) {
    if (date === now.date && t < now.minutes + LEAD_MINUTES) continue;
    if (isBarberFree(barber, date, t, duration, bookings)) out.push(fromMinutes(t));
  }
  return out;
}

/** Union of slots across all eligible barbers (for "Any Available Barber"). */
export function slotsFor(choice: string, barbers: Barber[], serviceIds: string[], date: string, duration: number, bookings: BusySlot[], shop: ShopHours = DEFAULT_SHOP_HOURS) {
  const pool = barbers.filter((b) => canPerform(b, serviceIds) && (choice === "any" || b.id === choice));
  return [...new Set(pool.flatMap((b) => barberSlots(b, date, duration, bookings, shop)))].sort();
}

/** For "any": pick the free barber with the lightest day. */
export function assignBarber(choice: string, barbers: Barber[], serviceIds: string[], date: string, time: string, duration: number, bookings: BusySlot[], shop: ShopHours = DEFAULT_SHOP_HOURS): Barber | null {
  const load = (b: Barber) => bookings.filter((k) => k.barberId === b.id && k.date === date && k.status !== "cancelled").length;
  return barbers
    .filter((b) => canPerform(b, serviceIds) && (choice === "any" || b.id === choice) && barberSlots(b, date, duration, bookings, shop).includes(time))
    .sort((a, b) => load(a) - load(b))[0] ?? null;
}

/** Earliest bookable moment (next 14 days) for a set of services across all eligible barbers. */
export function nextSlot(barbers: Barber[], serviceIds: string[], duration: number, bookings: BusySlot[], onlyBarber?: string, shop: ShopHours = DEFAULT_SHOP_HOURS) {
  const pool = barbers.filter((b) => canPerform(b, serviceIds) && (!onlyBarber || b.id === onlyBarber));
  for (let i = 0; i < 14; i++) {
    const date = addDays(nairobiNow().date, i);
    const times = pool.flatMap((b) => barberSlots(b, date, duration, bookings, shop)).sort();
    if (times.length) return { date, time: times[0], daysAway: i };
  }
  return null;
}
export function describeSlot(s: { date: string; time: string; daysAway: number } | null) {
  if (!s) return "";
  const day = s.daysAway === 0 ? "Today" : s.daysAway === 1 ? "Tomorrow" : formatDate(s.date, { weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${formatTime(s.time)}`;
}
