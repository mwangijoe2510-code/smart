"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSettings } from "@/hooks/use-repo";
import { settingsRepo } from "@/services/content-service";

import type { SiteSettings } from "@/types/content";
import { isEmail, safeUrl } from "@/lib/validation";
import { ImageInput, Title, validImage } from "@/components/dashboard/shared";
import { Field, Loading } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

type Key = Exclude<keyof SiteSettings, "id" | "logo">;
const fields: [Key, string, boolean?][] = [["businessName", "Business name"], ["description", "Business description", true], ["phone", "Phone number"], ["email", "Email"], ["location", "Location", true], ["openingHours", "Opening hours (display text)", true], ["story", "Our story (shown on Home and About; leave a blank line between paragraphs)", true], ["instagram", "Instagram link"], ["facebook", "Facebook link"], ["tiktok", "TikTok link"], ["whatsapp", "WhatsApp link (https://wa.me/…)"]];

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
    for (const k of ["instagram", "facebook", "tiktok", "whatsapp"] as const) if (v[k].trim() && !safeUrl(v[k])) x[k] = "Start the link with https://";
    if (!validImage(v.logo)) x.logo = "Use an http(s) link or upload a file.";
    setErr(x); if (Object.keys(x).length) return;
    await run(async () => { const list = await settingsRepo.list(); if (list.length) await settingsRepo.update("site", v); else await settingsRepo.create(v); }, "Settings saved.");
  }
  return (<form noValidate onSubmit={save} className="panel grid gap-4 p-5 md:grid-cols-2">
    {fields.map(([k, label, long]) => <div key={k} className={long ? "md:col-span-2" : ""}><Field label={label} error={err[k]}>{long ? <textarea rows={k === "location" ? 2 : k === "story" ? 9 : 3} className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <input className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</Field></div>)}
    <div className="md:col-span-2"><ImageInput label="Website logo" value={v.logo} onChange={(logo) => setV((x) => ({ ...x, logo }))} error={err.logo} /></div>
    <p className="text-xs text-fog md:col-span-2">Opening hours here are display text. Bookable times come from each barber&apos;s schedule.</p>
    <button className="btn btn-primary md:justify-self-start">Save settings</button>
  </form>);
}
type MailStatus = { ready: boolean; via: string | null; recipients: string[]; storage: string };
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
  return (<><Title title="Website settings" /><Form initial={settings} /><EmailPanel /><PasswordPanel /></>);
}
