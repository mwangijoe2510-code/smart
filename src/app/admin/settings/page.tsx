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
const fields: [Key, string, boolean?][] = [["businessName", "Business name"], ["description", "Business description", true], ["phone", "Phone number"], ["email", "Email"], ["location", "Location", true], ["openingHours", "Opening hours (display text)", true], ["instagram", "Instagram link"], ["facebook", "Facebook link"], ["tiktok", "TikTok link"], ["whatsapp", "WhatsApp link (https://wa.me/…)"]];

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
    {fields.map(([k, label, long]) => <div key={k} className={long ? "md:col-span-2" : ""}><Field label={label} error={err[k]}>{long ? <textarea rows={k === "location" ? 2 : 3} className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <input className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</Field></div>)}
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
export default function Page() {
  const { settings, loading } = useSettings();
  if (loading) return <Loading />;
  return (<><Title title="Website settings" /><Form initial={settings} /><EmailPanel /></>);
}
