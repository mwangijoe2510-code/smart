import { bookingsCol } from "@/server/data";
import { handle, json } from "@/server/http";
import type { BusySlot } from "@/types/booking";

export const dynamic = "force-dynamic";
/** Taken times only. No names, phones or notes ever leave this route. */
export const GET = handle(async () => {
  const all = await bookingsCol.list();
  const busy: BusySlot[] = all.filter((b) => b.status !== "cancelled").map(({ id, barberId, date, time, durationMinutes, status }) => ({ id, barberId, date, time, durationMinutes, status }));
  return json(busy);
});
