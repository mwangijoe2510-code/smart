export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Price/name snapshot so later price edits never rewrite history. */
export interface BookingLine { serviceId: string; name: string; price: number; startingPrice: boolean; durationMinutes: number }
export interface CustomerDetails { name: string; phone: string; email: string; notes: string }

export interface Booking {
  id: string;
  reference: string;
  lines: BookingLine[];
  barberId: string; // always a concrete barber
  barberName: string;
  requestedAny: boolean;
  date: string; // YYYY-MM-DD (Nairobi)
  time: string; // HH:mm (Nairobi)
  durationMinutes: number;
  total: number;
  customer: CustomerDetails;
  status: BookingStatus;
  createdAt: string;
  isDemoSeed?: boolean;
  manageToken?: string; // secret in the customer's cancel/reschedule link
  reminderSentAt?: string; // when the day-before reminder went out
  shopNotified?: boolean; // whether the shop was emailed about this booking
}

/** What the public booking page may know about taken times (no personal data). */
export type BusySlot = Pick<Booking, "id" | "barberId" | "date" | "time" | "durationMinutes" | "status">;

export interface BookingDraft {
  serviceIds: string[];
  barberId: string; // "any" or barber id
  date: string;
  time: string;
  customer: CustomerDetails;
}
