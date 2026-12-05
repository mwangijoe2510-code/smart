import { requireAdmin } from "@/server/auth";
import { handle, json } from "@/server/http";
import { runReminders } from "@/server/reminders";
export const dynamic = "force-dynamic";
/** "Send tomorrow's reminders now" button in Admin → Settings. */
export const POST = handle(async (req) => { await requireAdmin(req); return json(await runReminders()); });
