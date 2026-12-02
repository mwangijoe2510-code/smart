/** The only file that touches localStorage. Falls back to memory when storage is blocked. */
const PREFIX = "smartb:v2:";
const memory = new Map<string, string>();

export function readJSON<T>(key: string): T | null {
  let raw: string | null = memory.get(key) ?? null;
  if (raw === null) { try { raw = window.localStorage.getItem(PREFIX + key); } catch { /* blocked */ } }
  if (raw === null) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}
export function writeJSON<T>(key: string, value: T) {
  const raw = JSON.stringify(value);
  try { window.localStorage.setItem(PREFIX + key, raw); memory.delete(key); }
  catch (err) {
    if (err instanceof DOMException && err.name === "QuotaExceededError") throw new Error("Browser storage is full. Use a smaller image or an image link.");
    memory.set(key, raw);
  }
}
export function removeKey(key: string) { memory.delete(key); try { window.localStorage.removeItem(PREFIX + key); } catch { /* blocked */ } }
export const storageKey = (key: string) => PREFIX + key;
