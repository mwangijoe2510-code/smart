import { normalisePhone } from "@/lib/validation";
import type { Booking } from "@/types/booking";
import type { Customer } from "@/types/customer";

/** Customers are derived from bookings (grouped by phone). A backend can replace this with a customers table. */
export function deriveCustomers(bookings: Booking[]): Customer[] {
  const map = new Map<string, Booking[]>();
  for (const b of bookings) { const k = normalisePhone(b.customer.phone); map.set(k, [...(map.get(k) ?? []), b]); }
  return [...map.entries()].map(([key, list]) => {
    const history = [...list].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const latest = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const done = history.filter((b) => b.status === "completed");
    return { key, name: latest.customer.name, phone: latest.customer.phone, email: history.find((b) => b.customer.email)?.customer.email ?? "", history, totalVisits: done.length, totalSpent: done.reduce((n, b) => n + b.total, 0), lastDate: history[0].date };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
