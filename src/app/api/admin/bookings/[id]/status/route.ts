import { isBarberFree } from "@/lib/availability";
import { toMinutes } from "@/lib/time";
import { requireAdmin } from "@/server/auth";
import { bookingsCol, getSettings } from "@/server/data";
import { statusToCustomer } from "@/server/emails";
import { handle, HttpError, json, readJson, str } from "@/server/http";
import { sendMail } from "@/server/mail";
import { BOOKING_STATUSES, type BookingStatus } from "@/types/booking";

export const dynamic = "force-dynamic";
export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  await requireAdmin(req);
  const { id } = await params;
  const status = str((await readJson(req, 1000)).status, 20) as BookingStatus;
  if (!BOOKING_STATUSES.includes(status)) throw new HttpError(400, "Unknown status.");
  const { booking, changed } = await bookingsCol.tx(async (tx) => {
    const all = await tx.list(), b = all.find((x) => x.id === id);
    if (!b) throw new HttpError(404, "Booking not found.");
    if (b.status === "cancelled" && status !== "cancelled") {
      const stub = { id: b.barberId } as Parameters<typeof isBarberFree>[0];
      if (!isBarberFree(stub, b.date, toMinutes(b.time), b.durationMinutes, all, b.id)) throw new HttpError(409, "Can't reopen: another booking now occupies that time.");
    }
    return { booking: await tx.update(id, { status }), changed: b.status !== status };
  });
  let emailed = false;
  if (changed && booking.customer.email && (status === "confirmed" || status === "cancelled")) emailed = (await sendMail({ to: [booking.customer.email], ...statusToCustomer(booking, status, await getSettings()) })).sent;
  return json({ booking, emailed });
});
