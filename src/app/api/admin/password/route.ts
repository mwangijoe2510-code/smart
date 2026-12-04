import { checkPassword, requireAdmin, sessionCookie, setPassword } from "@/server/auth";
import { clientIp, handle, HttpError, json, rateLimit, readJson, str } from "@/server/http";

export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  await requireAdmin(req);
  rateLimit(`pw:${clientIp(req)}`, 6, 10 * 60_000);
  const b = await readJson(req, 2_000), cur = str(b.current, 200), next = str(b.next, 200);
  if (!(await checkPassword(cur))) throw new HttpError(403, "Your current password is wrong.");
  if (next.length < 10) throw new HttpError(400, "Use at least 10 characters for the new password.");
  if (next === cur) throw new HttpError(400, "The new password must be different.");
  await setPassword(next);
  // Every old login stops working; this one is renewed so you stay in.
  return json({ ok: true }, 200, { "Set-Cookie": await sessionCookie(req) });
});
