import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getKV } from "./kv";
import { HttpError, sameOrigin } from "./http";

const COOKIE = "sb_admin", TTL = 60 * 60 * 8, PW_KEY = "admin:password";
interface Stored { salt: string; hash: string; v: number }

const stored = () => getKV().get<Stored>(PW_KEY).catch(() => null);
export const adminConfigured = async () => Boolean(process.env.ADMIN_PASSWORD || (await stored()));
const key = (st: Stored | null) => `${process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "smartb"}:${st ? st.hash.slice(0, 16) : "env"}`;
const mac = (v: string, st: Stored | null) => createHmac("sha256", key(st)).update(v).digest("base64url");
const digest = (v: string) => createHash("sha256").update(v).digest();
const hashPw = (pw: string, salt: string) => scryptSync(pw, salt, 64).toString("hex");

/** A password changed in the admin panel wins over the ADMIN_PASSWORD setting. */
export async function checkPassword(pw: string) {
  const st = await stored();
  if (st) { const a = Buffer.from(hashPw(pw, st.salt)), b = Buffer.from(st.hash); return a.length === b.length && timingSafeEqual(a, b); }
  return Boolean(process.env.ADMIN_PASSWORD) && timingSafeEqual(digest(pw), digest(process.env.ADMIN_PASSWORD!));
}
export async function setPassword(pw: string) {
  const salt = randomBytes(16).toString("hex"), prev = await stored();
  await getKV().set(PW_KEY, { salt, hash: hashPw(pw, salt), v: (prev?.v ?? 0) + 1 } satisfies Stored);
}

export async function sessionCookie(req: Request, logout = false) {
  const exp = Math.floor(Date.now() / 1000) + TTL, st = await stored();
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${logout ? "" : `${exp}.${mac(String(exp), st)}`}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${logout ? 0 : TTL}${secure ? "; Secure" : ""}`;
}
export async function isAdmin(req: Request) {
  const st = await stored();
  if (!process.env.ADMIN_PASSWORD && !st) return false;
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const want = mac(exp, st);
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
/** Call first in every admin route. Mutations also get a same-origin check. */
export async function requireAdmin(req: Request) {
  if (req.method !== "GET") sameOrigin(req);
  if (!(await isAdmin(req))) throw new HttpError(401, "Please log in to the admin area.");
}
