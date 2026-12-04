import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { HttpError, sameOrigin } from "./http";

const COOKIE = "sb_admin", TTL = 60 * 60 * 8;
export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);
const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
const mac = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");
const digest = (v: string) => createHash("sha256").update(v).digest();

export const checkPassword = (pw: string) => adminConfigured() && timingSafeEqual(digest(pw), digest(process.env.ADMIN_PASSWORD!));

export function sessionCookie(req: Request, logout = false) {
  const exp = Math.floor(Date.now() / 1000) + TTL;
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${logout ? "" : `${exp}.${mac(String(exp))}`}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${logout ? 0 : TTL}${secure ? "; Secure" : ""}`;
}
export function isAdmin(req: Request) {
  if (!adminConfigured()) return false;
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const want = mac(exp);
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
/** Call first in every admin route. Mutations also get a same-origin check. */
export function requireAdmin(req: Request) {
  if (req.method !== "GET") sameOrigin(req);
  if (!isAdmin(req)) throw new HttpError(401, "Please log in to the admin area.");
}
