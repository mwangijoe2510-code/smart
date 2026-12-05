import { formatTime, nairobiNow, toMinutes, weekday, WEEKDAYS } from "./time";

/** One entry per weekday, Sunday first. null = closed. Times are "HH:mm" in Africa/Nairobi. */
export type ShopDay = { open: string; close: string } | null;
export type ShopHours = ShopDay[];

// Monday to Friday 8 AM to 8 PM, Saturday 8 AM to 7 PM, closed on Sunday.
const weekdayHours: ShopDay = { open: "08:00", close: "20:00" };
export const DEFAULT_SHOP_HOURS: ShopHours = [null, weekdayHours, weekdayHours, weekdayHours, weekdayHours, weekdayHours, { open: "08:00", close: "19:00" }];

const same = (a: ShopDay, b: ShopDay) => (a === null ? b === null : b !== null && a.open === b.open && a.close === b.close);
const span = (d: ShopDay) => (d ? `${formatTime(d.open)} to ${formatTime(d.close)}` : "Closed");

/** "Mon to Fri: 8:00 AM to 8:00 PM", "Sat: ...", "Sun: Closed" (consecutive equal days are grouped). */
export function describeShopHours(h: ShopHours): { days: string; hours: string }[] {
  const order = [1, 2, 3, 4, 5, 6, 0], out: { days: string; hours: string }[] = [];
  for (let i = 0; i < order.length; ) {
    let j = i; while (j + 1 < order.length && same(h[order[j + 1]], h[order[i]])) j++;
    out.push({ days: i === j ? WEEKDAYS[order[i]] : `${WEEKDAYS[order[i]]} to ${WEEKDAYS[order[j]]}`, hours: span(h[order[i]]) });
    i = j + 1;
  }
  return out;
}

export function openStatus(h: ShopHours, now = nairobiNow()): { open: boolean; text: string } {
  const today = h[weekday(now.date)];
  if (today && now.minutes >= toMinutes(today.open) && now.minutes < toMinutes(today.close)) return { open: true, text: `Open now, closes ${formatTime(today.close)}` };
  if (today && now.minutes < toMinutes(today.open)) return { open: false, text: `Closed, opens today ${formatTime(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const wd = (weekday(now.date) + i) % 7, d = h[wd];
    if (d) return { open: false, text: `Closed, opens ${i === 1 ? "tomorrow" : WEEKDAYS[wd]} ${formatTime(d.open)}` };
  }
  return { open: false, text: "Closed" };
}

export const validShopHours = (h: unknown): h is ShopHours => Array.isArray(h) && h.length === 7 && h.every((d) => d === null || (d && typeof d.open === "string" && typeof d.close === "string" && /^\d{2}:\d{2}$/.test(d.open) && /^\d{2}:\d{2}$/.test(d.close) && toMinutes(d.open) < toMinutes(d.close)));
