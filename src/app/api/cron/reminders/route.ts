import { timingSafeEqual } from "node:crypto";
import { handle, HttpError, json } from "@/server/http";
import { runReminders } from "@/server/reminders";

export const dynamic = "force-dynamic";
/** Called once a day by Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer <CRON_SECRET>". */
export const GET = handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new HttpError(503, "CRON_SECRET is not set.");
  const got = Buffer.from(req.headers.get("authorization") ?? ""), want = Buffer.from(`Bearer ${secret}`);
  if (got.length !== want.length || !timingSafeEqual(got, want)) throw new HttpError(401, "Not allowed.");
  return json(await runReminders());
});
