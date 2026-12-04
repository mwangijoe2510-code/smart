import { adminConfigured, checkPassword, sessionCookie } from "@/server/auth";
import { clientIp, handle, HttpError, json, rateLimit, readJson, sameOrigin, str } from "@/server/http";

export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  sameOrigin(req);
  if (!(await adminConfigured())) throw new HttpError(503, "Admin login is not set up. Set ADMIN_PASSWORD on the server.");
  rateLimit(`login:${clientIp(req)}`, 8, 10 * 60_000);
  const b = await readJson(req, 2_000);
  if (!(await checkPassword(str(b.password, 200)))) throw new HttpError(401, "Wrong password.");
  return json({ ok: true }, 200, { "Set-Cookie": await sessionCookie(req) });
});
