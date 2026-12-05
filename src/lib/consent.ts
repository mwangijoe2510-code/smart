/** The visitor's cookie choice, kept in their own browser. "accepted" = all, "essential" = only what the site needs. */
export type Consent = "accepted" | "essential";
const KEY = "sb_cookie_consent_v1", OPEN = "sb-open-cookie-settings";

export function readConsent(): Consent | null {
  try { const v = localStorage.getItem(KEY); return v === "accepted" || v === "essential" ? v : null; } catch { return null; }
}
export function writeConsent(v: Consent) { try { localStorage.setItem(KEY, v); } catch { /* private mode: the banner simply asks again next visit */ } }
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN));
export const COOKIE_SETTINGS_EVENT = OPEN;
