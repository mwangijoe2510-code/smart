import { addDays, formatDate, weekday } from "@/lib/time";
import { BOOKING_STATUSES, type Booking } from "@/types/booking";

export interface Row { label: string; appointments: number; revenue: number }
const revenueOf = (l: Booking[]) => l.filter((b) => b.status === "completed").reduce((n, b) => n + b.total, 0);
const row = (label: string, l: Booking[]): Row => ({ label, appointments: l.filter((b) => b.status !== "cancelled").length, revenue: revenueOf(l) });

export const daily = (b: Booking[], today: string, days = 14) =>
  Array.from({ length: days }, (_, i) => addDays(today, i - days + 1)).map((d) => row(formatDate(d, { day: "numeric", month: "short" }), b.filter((x) => x.date === d)));

export const weekly = (b: Booking[], today: string, weeks = 8) => {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  return Array.from({ length: weeks }, (_, i) => addDays(monday, (i - weeks + 1) * 7)).map((s) =>
    row(`Wk of ${formatDate(s, { day: "numeric", month: "short" })}`, b.filter((x) => x.date >= s && x.date <= addDays(s, 6))));
};

export const monthly = (b: Booking[], today: string, months = 6) => {
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: months }, (_, i) => new Date(Date.UTC(y, m - months + i, 1)).toISOString().slice(0, 7)).map((k) =>
    row(formatDate(`${k}-01`, { month: "short", year: "numeric" }), b.filter((x) => x.date.startsWith(k))));
};

export function popularServices(b: Booking[]): Row[] {
  const map = new Map<string, Row>();
  for (const k of b) if (k.status !== "cancelled") for (const l of k.lines) {
    const r = map.get(l.serviceId) ?? { label: l.name, appointments: 0, revenue: 0 };
    r.appointments++; if (k.status === "completed") r.revenue += l.price;
    map.set(l.serviceId, r);
  }
  return [...map.values()].sort((a, z) => z.appointments - a.appointments);
}

export function barberPerformance(b: Booking[]) {
  const ids = [...new Set(b.map((x) => x.barberId))];
  return ids.map((id) => {
    const l = b.filter((x) => x.barberId === id);
    return { ...row(l[l.length - 1].barberName, l), completed: l.filter((x) => x.status === "completed").length, cancelled: l.filter((x) => x.status === "cancelled").length };
  }).sort((a, z) => z.revenue - a.revenue);
}

export const statusBreakdown = (b: Booking[]) => BOOKING_STATUSES.map((s) => {
  const l = b.filter((x) => x.status === s);
  return { label: s[0].toUpperCase() + s.slice(1), appointments: l.length, revenue: l.reduce((n, x) => n + x.total, 0) };
});

// ---- extra reports ----
const live = (b: Booking[]) => b.filter((x) => x.status !== "cancelled");

/** Share of bookings per service: the top few, with the rest grouped as "Other". */
export function serviceMix(b: Booking[], top = 6) {
  const all = popularServices(b), head = all.slice(0, top), rest = all.slice(top);
  return rest.length ? [...head, { label: "Other services", appointments: rest.reduce((n, r) => n + r.appointments, 0), revenue: rest.reduce((n, r) => n + r.revenue, 0) }] : head;
}

/** Weekday x hour grid of appointment starts (cancelled ones excluded). */
export function busyTimes(b: Booking[], from = 8, to = 20) {
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  const grid = Array.from({ length: 7 }, () => hours.map(() => 0));
  for (const k of live(b)) { const h = Number(k.time.slice(0, 2)); if (h >= from && h < to) grid[weekday(k.date)][h - from]++; }
  return { hours, grid };
}

/** Per month: appointments from first-time customers vs returning ones (a customer = phone number). */
export function newVsReturning(b: Booking[], today: string, months = 6) {
  const key = (x: Booking) => x.customer.phone.replace(/\D/g, "");
  const first = new Map<string, string>();
  for (const x of live(b)) { const k = key(x), cur = first.get(k); if (!cur || x.date < cur) first.set(k, x.date); }
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: months }, (_, i) => new Date(Date.UTC(y, m - months + i, 1)).toISOString().slice(0, 7)).map((mk) => {
    const l = live(b).filter((x) => x.date.startsWith(mk));
    const fresh = l.filter((x) => first.get(key(x))!.startsWith(mk)).length;
    return { label: formatDate(`${mk}-01`, { month: "short" }), fresh, returning: l.length - fresh };
  });
}

export function kpis(b: Booking[]) {
  const done = b.filter((x) => x.status === "completed"), booked = live(b);
  const revenue = revenueOf(b);
  return {
    revenue, appointments: booked.length, avgTicket: done.length ? Math.round(revenue / done.length) : 0,
    completion: b.length ? Math.round((done.length / b.length) * 100) : 0, cancelRate: b.length ? Math.round((b.filter((x) => x.status === "cancelled").length / b.length) * 100) : 0,
    customers: new Set(booked.map((x) => x.customer.phone.replace(/\D/g, ""))).size,
  };
}
