export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

export const json = (data: unknown, status = 200, headers: HeadersInit = {}) => Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Wraps a route so thrown HttpErrors become tidy JSON and nothing else leaks. */
export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try { return await fn(req, ctx); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error("[api]", e);
      return json({ error: "Something went wrong on our side. Please try again." }, 500);
    }
  };
}

export async function readJson(req: Request, max = 1_000_000): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > max) throw new HttpError(413, "That request is too large. Try a smaller image.");
  try {
    const v = JSON.parse(text);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw 0;
    return v;
  } catch { throw new HttpError(400, "That request could not be read."); }
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";

// Best-effort limiter (per server instance). Real abuse protection belongs at the host/CDN.
const hits = new Map<string, number[]>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now(), recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
  hits.set(key, [...recent, now]);
}

/** Blocks cross-site form posts. Browsers always send Origin on these requests. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let ok = false;
  try { ok = new URL(origin).host === host; } catch { /* malformed */ }
  if (!ok) throw new HttpError(403, "Request blocked.");
}

/** Public address of the site, used in links inside emails and texts. */
export function baseUrl(req?: Request) {
  const env = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return (env || (req ? new URL(req.url).origin : "http://localhost:3000")).replace(/\/$/, "");
}
export const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
