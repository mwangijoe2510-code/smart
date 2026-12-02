import type { Booking, BookingStatus } from "@/types/booking";
import { demoBarbers } from "./demo-barbers";
import { demoCustomers } from "./demo-customers";
import { demoServices } from "./demo-services";
import { addDays, nairobiToday, weekday } from "@/lib/time";

/** [dayOffset, time, barberIndex, serviceIds, customerIndex, status] */
const rows: [number, string, number, string[], number, BookingStatus][] = [
  [-27, "10:00", 0, ["haircut"], 0, "completed"], [-24, "11:30", 1, ["hair-colour"], 1, "completed"],
  [-20, "14:00", 2, ["childrens-cut"], 2, "completed"], [-17, "09:30", 0, ["haircut", "beards"], 3, "completed"],
  [-13, "15:00", 1, ["hair-dye"], 4, "cancelled"], [-10, "12:00", 0, ["beards"], 0, "completed"],
  [-7, "10:30", 2, ["haircut"], 5, "completed"], [-5, "16:00", 1, ["haircut", "hair-dye"], 6, "completed"],
  [-3, "11:00", 0, ["haircut"], 7, "completed"], [-2, "13:30", 2, ["childrens-cut"], 2, "completed"],
  [-1, "10:00", 1, ["beards"], 1, "completed"], [-1, "14:30", 0, ["haircut"], 3, "cancelled"],
  [0, "09:30", 0, ["haircut", "beards"], 4, "confirmed"], [0, "15:00", 1, ["hair-colour"], 5, "pending"],
  [1, "11:00", 2, ["childrens-cut"], 6, "pending"], [2, "10:00", 0, ["haircut"], 0, "confirmed"],
  [4, "12:30", 1, ["hair-dye", "beards"], 7, "pending"], [6, "14:00", 0, ["haircut"], 3, "pending"],
];

export function buildDemoBookings(): Booking[] {
  const today = nairobiToday();
  return rows.map(([offset, time, bi, ids, ci, status], i) => {
    const barber = demoBarbers[bi];
    const lines = ids.map((id) => {
      const s = demoServices.find((x) => x.id === id)!;
      return { serviceId: s.id, name: s.name, price: s.price, startingPrice: s.startingPrice, durationMinutes: s.durationMinutes };
    });
    // keep seeded rows on the barber's working days
    let date = addDays(today, offset);
    while (offset !== 0 && !barber.workingDays.includes(weekday(date))) date = addDays(date, offset < 0 ? -1 : 1);
    return {
      id: `seed-${i}`, reference: `DEMO-${String(1001 + i)}`, lines, barberId: barber.id, barberName: barber.name, requestedAny: false,
      date, time, durationMinutes: lines.reduce((n, l) => n + l.durationMinutes, 0), total: lines.reduce((n, l) => n + l.price, 0),
      customer: demoCustomers[ci], status, createdAt: `${addDays(date, -2)}T08:00:00+03:00`, isDemoSeed: true,
    };
  });
}
