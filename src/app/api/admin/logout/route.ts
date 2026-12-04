import { sessionCookie } from "@/server/auth";
import { handle, json } from "@/server/http";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => json({ ok: true }, 200, { "Set-Cookie": await sessionCookie(req, true) }));
