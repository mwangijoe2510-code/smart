import { api } from "@/lib/api";
import type { Booking, BookingDraft, BookingStatus, BusySlot } from "@/types/booking";
import { remoteRepository } from "./repository";

/** Public: taken times only, no personal details. */
export const availabilityRepo = remoteRepository<BusySlot>("/api/availability", { readOnly: true });
/** Admin only: full booking records. */
export const bookingRepo = remoteRepository<Booking>("/api/data/bookings", { resource: "bookings" });

export class SlotTakenError extends Error {}

export async function createBooking(draft: BookingDraft & { website?: string }): Promise<Booking> {
  try {
    const r = await api<{ booking: Booking }>("/api/bookings", { method: "POST", body: draft });
    availabilityRepo.refresh();
    return r.booking;
  } catch (e) {
    availabilityRepo.refresh();
    if (e instanceof Error && (e as { status?: number }).status === 409) throw new SlotTakenError(e.message);
    throw e;
  }
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  const r = await api<{ emailed: boolean }>(`/api/admin/bookings/${encodeURIComponent(id)}/status`, { method: "POST", body: { status } });
  bookingRepo.refresh();
  return r;
}
