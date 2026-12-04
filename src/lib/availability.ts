import type { Barber } from "@/types/barber";
import type { BusySlot } from "@/types/booking";
import { addDays, fromMinutes, nairobiNow, toMinutes, weekday } from "./time";

export const SLOT_STEP = 30;
export const LEAD_MINUTES = 30;
export const BOOKING_WINDOW_DAYS = 60;

export const canPerform = (b: Barber, serviceIds: string[]) => b.active && b.available && serviceIds.every((id) => b.serviceIds.includes(id));
export const overlaps = (aStart: number, aLen: number, bStart: number, bLen: number) => aStart < bStart + bLen && bStart < aStart + aLen;

export function isBarberFree(barber: Barber, date: string, start: number, duration: number, bookings: BusySlot[], ignoreId?: string) {
  return !bookings.some((k) => k.id !== ignoreId && k.status !== "cancelled" && k.barberId === barber.id && k.date === date && overlaps(start, duration, toMinutes(k.time), k.durationMinutes));
}

export function barberSlots(barber: Barber, date: string, duration: number, bookings: BusySlot[], now = nairobiNow()): string[] {
  if (duration <= 0 || date < now.date || date > addDays(now.date, BOOKING_WINDOW_DAYS)) return [];
  if (!barber.workingDays.includes(weekday(date)) || barber.timeOff.includes(date)) return [];
  const out: string[] = [];
  const end = toMinutes(barber.hours.end);
  for (let t = toMinutes(barber.hours.start); t + duration <= end; t += SLOT_STEP) {
    if (date === now.date && t < now.minutes + LEAD_MINUTES) continue;
    if (isBarberFree(barber, date, t, duration, bookings)) out.push(fromMinutes(t));
  }
  return out;
}

/** Union of slots across all eligible barbers (for "Any Available Barber"). */
export function slotsFor(choice: string, barbers: Barber[], serviceIds: string[], date: string, duration: number, bookings: BusySlot[]) {
  const pool = barbers.filter((b) => canPerform(b, serviceIds) && (choice === "any" || b.id === choice));
  return [...new Set(pool.flatMap((b) => barberSlots(b, date, duration, bookings)))].sort();
}

/** For "any": pick the free barber with the lightest day. */
export function assignBarber(choice: string, barbers: Barber[], serviceIds: string[], date: string, time: string, duration: number, bookings: BusySlot[]): Barber | null {
  const load = (b: Barber) => bookings.filter((k) => k.barberId === b.id && k.date === date && k.status !== "cancelled").length;
  return barbers
    .filter((b) => canPerform(b, serviceIds) && (choice === "any" || b.id === choice) && barberSlots(b, date, duration, bookings).includes(time))
    .sort((a, b) => load(a) - load(b))[0] ?? null;
}
