import { demoBookings, demoMessages, demoReviews } from "@/data/demo-records";
import { nairobiToday } from "@/lib/time";
import { bookingsCol, messagesCol, reviewsCol } from "@/server/data";
import { requireAdmin } from "@/server/auth";
import { handle, HttpError, json, readJson, str } from "@/server/http";

export const dynamic = "force-dynamic";
const isDemo = (id: string) => id.startsWith("demo-");

async function clear() {
  for (const col of [bookingsCol, reviewsCol, messagesCol]) {
    await col.tx(async (t) => { for (const x of await t.list()) if (isDemo(x.id)) await t.remove(x.id); });
  }
}
/** Admin only. "clear" removes demo records; "load" clears them first, then adds a fresh set dated around today. Real records are never touched. */
export const POST = handle(async (req) => {
  await requireAdmin(req);
  const action = str((await readJson(req, 1_000)).action, 10);
  if (action !== "clear" && action !== "load") throw new HttpError(400, "Unknown action.");
  await clear();
  if (action === "load") {
    const today = nairobiToday();
    const real = new Set((await bookingsCol.list()).map((b) => `${b.barberId} ${b.date} ${b.time}`));
    for (const b of demoBookings(today)) if (!real.has(`${b.barberId} ${b.date} ${b.time}`)) await bookingsCol.create(b);
    for (const r of demoReviews(today)) await reviewsCol.create(r);
    for (const m of demoMessages(today)) await messagesCol.create(m);
  }
  return json({ ok: true });
});
