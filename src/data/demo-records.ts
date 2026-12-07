import type { Booking, BookingLine } from "@/types/booking";
import type { ContactMessage } from "@/types/content";
import type { Review } from "@/types/review";
import { addDays, weekday } from "@/lib/time";
import { demoServices } from "./demo-services";

/** Pretend customers for demos. Names are common Kenyan names; phones and emails are obviously fake. */
const PEOPLE = [
  ["Brian Kiprop", "0700 000 101"], ["Kevin Mutai", "0700 000 102"], ["Faith Chebet", "0700 000 103"], ["Dennis Otieno", "0700 000 104"],
  ["Mercy Wanjiru", "0700 000 105"], ["Collins Kemboi", "0700 000 106"], ["Allan Njoroge", "0700 000 107"], ["Ruth Jepchirchir", "0700 000 108"],
  ["Samuel Barasa", "0700 000 109"], ["Joy Achieng", "0700 000 110"], ["Victor Rono", "0700 000 111"], ["Esther Naliaka", "0700 000 112"],
] as const;
const BARBERS: Record<string, string> = { "smart-b": "Smart B", salim: "Salim", "barber-c": "Sample Barber C" };

// [day offset from today, time, barber, service ids, person, status]
const PLAN: [number, string, string, string[], number, Booking["status"]][] = [
  [-14, "09:00", "smart-b", ["gents-faded"], 0, "completed"], [-12, "11:30", "salim", ["gents-dye-2nd"], 1, "completed"],
  [-10, "14:00", "barber-c", ["ladies-haircut"], 2, "completed"], [-9, "10:00", "smart-b", ["gents-faded", "beard-grooming"], 3, "completed"],
  [-7, "16:00", "salim", ["ladies-colour"], 4, "completed"], [-6, "09:30", "barber-c", ["kids-faded"], 5, "completed"],
  [-5, "12:00", "smart-b", ["gents-clean-shave"], 6, "completed"], [-4, "15:00", "salim", ["dreadlocks-retouch"], 7, "completed"],
  [-3, "10:30", "smart-b", ["gents-faded"], 0, "completed"], [-2, "13:00", "barber-c", ["facial", "manicure"], 2, "completed"],
  [-2, "17:30", "salim", ["gents-faded"], 8, "cancelled"], [-1, "11:00", "smart-b", ["gents-dye-1st"], 9, "completed"],
  [0, "16:30", "smart-b", ["gents-faded", "beard-grooming"], 10, "confirmed"], [0, "18:00", "salim", ["gents-clean-shave"], 11, "pending"],
  [1, "09:00", "smart-b", ["gents-faded"], 1, "confirmed"], [1, "11:00", "barber-c", ["ladies-haircut", "shampooing"], 4, "confirmed"],
  [1, "15:30", "salim", ["hair-highlight"], 7, "pending"], [2, "10:00", "smart-b", ["kids-clean-shave"], 5, "confirmed"],
  [3, "14:00", "salim", ["gents-dye-2nd"], 3, "pending"], [4, "12:30", "barber-c", ["pedicure"], 2, "confirmed"],
];

const line = (id: string): BookingLine => { const s = demoServices.find((x) => x.id === id)!; return { serviceId: s.id, name: s.name, price: s.price, startingPrice: s.startingPrice, durationMinutes: s.durationMinutes }; };

export function demoBookings(today: string): Booking[] {
  return PLAN.map(([off, time, barberId, ids, p, status], i) => {
    let date = addDays(today, off);
    if (weekday(date) === 0) date = addDays(date, off < 0 ? -1 : 1); // the shop is closed on Sundays
    const lines = ids.map(line);
    const [name, phone] = PEOPLE[p];
    return {
      id: `demo-bk-${i + 1}`, reference: `SB-DEMO-${String(i + 1).padStart(2, "0")}`, lines, barberId, barberName: BARBERS[barberId], requestedAny: i % 4 === 3,
      date, time, durationMinutes: lines.reduce((n, l) => n + l.durationMinutes, 0), total: lines.reduce((n, l) => n + l.price, 0),
      customer: { name, phone, email: `${name.split(" ")[0].toLowerCase()}@example.com`, notes: i % 5 === 0 ? "Demo booking." : "" },
      status, createdAt: new Date(Date.parse(`${addDays(today, Math.min(off, 0) - 1)}T08:00:00Z`) + i * 3_600_000).toISOString(), isDemoSeed: true,
    };
  });
}

export function demoReviews(today: string): Review[] {
  const rows: [string, number, string][] = [
    ["Brian K.", 5, "Clean fade and the shop is spotless. Booked online in a minute and was seen on time."],
    ["Faith C.", 5, "Lovely service and a calm, comfortable space. The prices are clear before you book."],
    ["Dennis O.", 5, "Beard grooming was sharp and neat. I will be back."],
    ["Mercy W.", 4, "Great colour work and friendly team. Easy to find on the second floor."],
    ["Allan N.", 5, "Took my son for his first proper haircut. Patient barber and he loved it."],
  ];
  return rows.map(([author, rating, text], i) => ({ id: `demo-rv-${i + 1}`, author, rating, text, published: true, isDemo: true, createdAt: new Date(Date.parse(`${addDays(today, -3 - i * 4)}T09:00:00Z`)).toISOString() }));
}

export function demoMessages(today: string): ContactMessage[] {
  return [
    { id: "demo-ms-1", name: "Joy Achieng", phone: "0700 000 110", email: "joy@example.com", message: "Hello, do you take walk-ins on Saturdays or is it booking only? Demo message.", createdAt: new Date(`${addDays(today, -1)}T07:20:00Z`).toISOString() },
    { id: "demo-ms-2", name: "Victor Rono", phone: "0700 000 111", email: "victor@example.com", message: "Can I book dreadlocks installation for two people on the same day? Demo message.", createdAt: new Date(`${addDays(today, -2)}T12:05:00Z`).toISOString() },
  ];
}
