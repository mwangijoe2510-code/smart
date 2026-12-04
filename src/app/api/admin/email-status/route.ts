import { requireAdmin } from "@/server/auth";
import { handle, json } from "@/server/http";
import { mailConfig } from "@/server/mail";
import { getKV } from "@/server/kv";
export const dynamic = "force-dynamic";
const mask = (e: string) => e.replace(/^(.).*(@.*)$/, "$1•••$2");
export const GET = handle(async (req) => {
  await requireAdmin(req);
  const c = mailConfig();
  return json({ ready: c.ready, via: c.via, recipients: c.to.map(mask), storage: getKV().kind });
});
