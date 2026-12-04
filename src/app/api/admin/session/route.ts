import { adminConfigured, isAdmin } from "@/server/auth";
import { handle, json } from "@/server/http";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => json({ configured: await adminConfigured(), authenticated: await isAdmin(req) }));
