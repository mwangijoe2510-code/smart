import { buildDemoBookings } from "@/data/demo-bookings";
import { assignBarber, isBarberFree } from "@/lib/availability";
import { toMinutes } from "@/lib/time";
import { uid } from "@/lib/utils";
import { validateCustomer } from "@/lib/validation";
import type { Booking, BookingDraft, BookingStatus } from "@/types/booking";
import { barberRepo } from "./barber-service";
import { localRepository } from "./repository";
import { serviceRepo } from "./service-service";

export const bookingRepo = localRepository<Booking>("bookings", buildDemoBookings);

export class SlotTakenError extends Error {}

const reference = (existing: Booking[]) => {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let ref = "";
  do ref = "SB-" + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  while (existing.some((b) => b.reference === ref));
  return ref;
};

/** Re-checks everything against current data before saving. On a real backend this belongs in a database transaction. */
export async function createBooking(draft: BookingDraft): Promise<Booking> {
  const [services, barbers, bookings] = await Promise.all([serviceRepo.list(), barberRepo.list(), bookingRepo.list()]);
  const chosen = services.filter((s) => s.published && draft.serviceIds.includes(s.id));
  if (!chosen.length || chosen.length !== draft.serviceIds.length) throw new Error("A selected service is no longer available. Please review your services.");
  if (Object.keys(validateCustomer(draft.customer)).length) throw new Error("Please check your details.");
  const duration = chosen.reduce((n, s) => n + s.durationMinutes, 0);
  const barber = assignBarber(draft.barberId, barbers, draft.serviceIds, draft.date, draft.time, duration, bookings);
  if (!barber) throw new SlotTakenError("That time is no longer available. Please pick another slot.");
  const booking: Booking = {
    id: uid(), reference: reference(bookings), barberId: barber.id, barberName: barber.name, requestedAny: draft.barberId === "any",
    lines: chosen.map((s) => ({ serviceId: s.id, name: s.name, price: s.price, startingPrice: s.startingPrice, durationMinutes: s.durationMinutes })),
    date: draft.date, time: draft.time, durationMinutes: duration, total: chosen.reduce((n, s) => n + s.price, 0),
    customer: { name: draft.customer.name.trim(), phone: draft.customer.phone.trim(), email: draft.customer.email.trim(), notes: draft.customer.notes.trim() },
    status: "pending", createdAt: new Date().toISOString(), isDemoSeed: false,
  };
  await bookingRepo.create(booking);
  return booking;
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  const bookings = await bookingRepo.list();
  const b = bookings.find((x) => x.id === id);
  if (!b) throw new Error("Booking not found.");
  if (b.status === "cancelled" && status !== "cancelled") {
    const stub = { id: b.barberId } as Parameters<typeof isBarberFree>[0];
    if (!isBarberFree(stub, b.date, toMinutes(b.time), b.durationMinutes, bookings, b.id)) throw new Error("Can't reopen: another booking now occupies that time.");
  }
  await bookingRepo.update(id, { status });
}
