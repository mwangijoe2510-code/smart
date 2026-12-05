"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSettings } from "@/hooks/use-repo";
import { settingsRepo } from "@/services/content-service";

import type { SiteSettings } from "@/types/content";
import { validShopHours, type ShopHours } from "@/lib/shop-hours";
import { WEEKDAYS } from "@/lib/time";
import { isEmail, safeUrl } from "@/lib/validation";
import { ImageInput, Title, validImage } from "@/components/dashboard/shared";
import { Field, Loading } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

type Key = Exclude<keyof SiteSettings, "id" | "logo" | "shopHours">;
const fields: [Key, string, boolean?][] = [["businessName", "Business name"], ["description", "Business description", true], ["phone", "Phone number"], ["email", "Email"], ["location", "Location", true], ["openingHours", "Hours note (optional, e.g. holiday closures; shown under the weekly hours)", true], ["story", "Our story (shown on Home and About; leave a blank line between paragraphs)", true], ["googleProfile", "Google Business Profile link (the shop's Google Maps listing)"], ["googleReview", "Google review link (opens the \"write a review\" box)"], ["instagram", "Instagram link"], ["facebook", "Facebook link"], ["tiktok", "TikTok link"], ["whatsapp", "WhatsApp link (https://wa.me/…)"]];

function Form({ initial }: { initial: SiteSettings }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<Record<string, string>>({});
  const run = useAction();
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!v.businessName.trim()) x.businessName = "Required.";
    if (!v.location.trim()) x.location = "Required.";
    if (v.email.trim() && !v.email.startsWith("[") && !isEmail(v.email)) x.email = "Enter a valid email.";
    for (const k of ["googleProfile", "googleReview", "instagram", "facebook", "tiktok", "whatsapp"] as const) if (v[k].trim() && !safeUrl(v[k])) x[k] = "Start the link with https://";
    if (!validShopHours(v.shopHours)) x.shopHours = "Each open day needs a closing time later than its opening time.";
    if (!validImage(v.logo)) x.logo = "Use an http(s) link or upload a file.";
    setErr(x); if (Object.keys(x).length) return;
    await run(async () => { const list = await settingsRepo.list(); if (list.length) await settingsRepo.update("site", v); else await settingsRepo.create(v); }, "Settings saved.");
  }
  return (<form noValidate onSubmit={save} className="panel grid gap-4 p-5 md:grid-cols-2">
    {fields.map(([k, label, long]) => <div key={k} className={long ? "md:col-span-2" : ""}><Field label={label} error={err[k]}>{long ? <textarea rows={k === "location" ? 2 : k === "story" ? 9 : 3} className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <input className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</Field></div>)}
    <fieldset className="md:col-span-2"><legend className="label">Weekly opening hours (customers can only book inside these times)</legend>
      <ul className="mt-2 space-y-2">{[1, 2, 3, 4, 5, 6, 0].map((d) => { const day = v.shopHours[d]; const set = (nv: ShopHours[number]) => setV({ ...v, shopHours: v.shopHours.map((x, i) => (i === d ? nv : x)) });
        return <li key={d} className="grid grid-cols-[4rem_auto_1fr] items-center gap-3 sm:grid-cols-[5rem_8rem_1fr]"><span className="font-bold">{WEEKDAYS[d]}</span>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!day} onChange={(e) => set(e.target.checked ? { open: "08:00", close: "20:00" } : null)} />Open</label>
          {day ? <span className="flex items-center gap-2"><input aria-label={`${WEEKDAYS[d]} opens`} type="time" className="field w-32" value={day.open} onChange={(e) => set({ ...day, open: e.target.value })} />to<input aria-label={`${WEEKDAYS[d]} closes`} type="time" className="field w-32" value={day.close} onChange={(e) => set({ ...day, close: e.target.value })} /></span> : <span className="text-sm text-fog">Closed</span>}</li>; })}</ul>
      {err.shopHours && <p role="alert" className="mt-2 text-sm text-red-300">{err.shopHours}</p>}
    </fieldset>
    <div className="md:col-span-2"><ImageInput label="Website logo" value={v.logo} onChange={(logo) => setV((x) => ({ ...x, logo }))} error={err.logo} /></div>
    <p className="text-xs text-fog md:col-span-2">Bookable times are the overlap of these opening hours and each barber&apos;s own schedule (Admin → Barbers).</p>
    <button className="btn btn-primary md:justify-self-start">Save settings</button>
  </form>);
}
function RemindersPanel() {
  const [st, setSt] = useState<MailStatus | null>(null), [busy, setBusy] = useState(false);
  const run = useAction();
  useEffect(() => { api<MailStatus>("/api/admin/email-status").then(setSt).catch(() => {}); }, []);
  if (!st) return null;
  return (<section className="panel mt-8 p-5"><h2 className="text-xl">Reminders</h2>
    <ul className="mt-2 space-y-1 text-sm text-fog">
      <li>Every day at 5:00 PM the site reminds customers who booked for <strong className="text-white">tomorrow</strong>: {st.cron ? "automatic reminders are on" : <span className="text-brand-light">automatic reminders are OFF (add CRON_SECRET on the server)</span>}.</li>
      <li>By email: {st.ready ? "on, for customers who gave an email." : "off until email is set up."}</li>
      <li>By SMS: {st.sms ? "on (Africa's Talking)." : "off. Add AT_USERNAME and AT_API_KEY from an Africa's Talking account to turn it on."}</li>
      <li>WhatsApp: open Appointments and press <strong className="text-white">WhatsApp reminder</strong> next to a booking to message the customer yourself.</li>
    </ul>
    <button className="btn btn-ghost mt-3" disabled={busy} onClick={async () => { setBusy(true); await run(() => api<{ due: number; emailed: number; texted: number; failed: number }>("/api/admin/reminders", { method: "POST" }), (r) => `Tomorrow: ${r.due} booking${r.due === 1 ? "" : "s"}, ${r.emailed} emailed, ${r.texted} texted${r.failed ? `, ${r.failed} failed` : ""}.`); setBusy(false); }}>{busy ? "Sending…" : "Send tomorrow's reminders now"}</button>
  </section>);
}
type MailStatus = { sms: boolean; cron: boolean; ready: boolean; via: string | null; recipients: string[]; storage: string };
function EmailPanel() {
  const [st, setSt] = useState<MailStatus | null>(null), [busy, setBusy] = useState(false);
  const run = useAction();
  useEffect(() => { api<MailStatus>("/api/admin/email-status").then(setSt).catch(() => {}); }, []);
  if (!st) return null;
  return (<section className="panel mt-8 p-5"><h2 className="text-xl">Email alerts</h2>
    {st.ready
      ? <p className="mt-2 text-sm text-fog">New bookings and website messages are emailed to <strong className="text-white">{st.recipients.join(", ")}</strong> (sent {st.via === "smtp" ? "through your mail server" : "through Resend"}). Customers who give an email also get a receipt.</p>
      : <p role="status" className="mt-2 text-sm text-fog">Not set up yet, so nothing is being emailed. Bookings are still saved and appear under Appointments. Add <code>NOTIFY_EMAIL</code> and the mail settings on the server (see README), then restart.</p>}
    <button className="btn btn-ghost mt-3" disabled={!st.ready || busy} onClick={async () => { setBusy(true); await run(() => api("/api/admin/test-email", { method: "POST" }), "Test email sent. Check the inbox."); setBusy(false); }}>{busy ? "Sending…" : "Send a test email"}</button>
  </section>);
}
function PasswordPanel() {
  const [v, setV] = useState({ current: "", next: "", again: "" }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const run = useAction();
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (v.next.length < 10) return setErr("Use at least 10 characters.");
    if (v.next !== v.again) return setErr("The two new passwords do not match.");
    setBusy(true);
    const ok = await run(() => api("/api/admin/password", { method: "POST", body: { current: v.current, next: v.next } }), "Password changed. Other logins were signed out.");
    setBusy(false);
    if (ok) setV({ current: "", next: "", again: "" }); else setErr("Could not change the password. Check the current one.");
  }
  return (<section className="panel mt-8 p-5"><h2 className="text-xl">Change admin password</h2>
    <p className="mt-1 text-sm text-fog">Pick something long that only you know. Changing it signs out everyone else.</p>
    <form onSubmit={submit} noValidate className="mt-4 grid max-w-md gap-3">
      <Field label="Current password"><input type="password" autoComplete="current-password" className="field" value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} /></Field>
      <Field label="New password (10+ characters)"><input type="password" autoComplete="new-password" className="field" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} /></Field>
      <Field label="New password again"><input type="password" autoComplete="new-password" className="field" value={v.again} onChange={(e) => setV({ ...v, again: e.target.value })} /></Field>
      {err && <p role="alert" className="text-sm text-red-300">{err}</p>}
      <button className="btn btn-primary justify-self-start" disabled={busy || !v.current || !v.next}>{busy ? "Saving…" : "Change password"}</button>
    </form></section>);
}
export default function Page() {
  const { settings, loading } = useSettings();
  if (loading) return <Loading />;
  return (<><Title title="Website settings" /><Form initial={settings} /><EmailPanel /><RemindersPanel /><PasswordPanel /></>);
}
