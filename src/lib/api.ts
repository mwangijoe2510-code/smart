export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export const UNAUTH_EVENT = "sb-unauthorised";

/** Small fetch wrapper: JSON in/out, readable errors, and a signal when the admin session has ended. */
export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: init.method ?? "GET", cache: "no-store", credentials: "same-origin", headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined, body: init.body !== undefined ? JSON.stringify(init.body) : undefined });
  } catch { throw new ApiError(0, "No connection. Check your internet and try again."); }
  const data = await res.json().catch(() => ({})) as { error?: string };
  if (!res.ok) {
    if (res.status === 401 && path.startsWith("/api/") && !path.startsWith("/api/admin/login") && typeof window !== "undefined") window.dispatchEvent(new Event(UNAUTH_EVENT));
    throw new ApiError(res.status, data.error ?? "Something went wrong. Please try again.");
  }
  return data as T;
}
