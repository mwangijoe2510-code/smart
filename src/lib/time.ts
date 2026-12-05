export const TIMEZONE = "Africa/Nairobi";

export function nairobiNow(at: Date = new Date()): { date: string; minutes: number } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(at).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
export const nairobiToday = () => nairobiNow().date;

// Calendar maths on plain dates is done in UTC so the visitor's own timezone never shifts a day.
export const toUTC = (d: string) => new Date(`${d}T00:00:00Z`);
export const addDays = (d: string, n: number) => { const x = toUTC(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const weekday = (d: string) => toUTC(d).getUTCDay();
export const toMinutes = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const fromMinutes = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
export const formatDate = (d: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(toUTC(d));
export const formatTime = (t: string) => { const m = toMinutes(t); const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Minutes from now until a Nairobi date and time (negative = already past). */
export const minutesUntil = (date: string, time: string, now = nairobiNow()) => Math.round((toUTC(date).getTime() - toUTC(now.date).getTime()) / 60000) + toMinutes(time) - now.minutes;
