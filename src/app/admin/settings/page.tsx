"use client";
import { useState } from "react";
import { useSettings } from "@/hooks/use-repo";
import { settingsRepo, galleryRepo, reviewRepo, messageRepo } from "@/services/content-service";
import { bookingRepo } from "@/services/booking-service";
import { serviceRepo } from "@/services/service-service";
import { barberRepo } from "@/services/barber-service";
import { defaultSettings } from "@/data/demo-settings";
import type { SiteSettings } from "@/types/content";
import { isEmail, safeUrl } from "@/lib/validation";
import { ImageInput, Title, validImage } from "@/components/dashboard/shared";
import { Confirm, Field, Loading } from "@/components/ui/misc";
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
export default function Page() {
  const { settings, loading } = useSettings();
  const [ask, setAsk] = useState(false); const [version, setVersion] = useState(0);
  const run = useAction();
  if (loading) return <Loading />;
  const reset = () => run(async () => { await Promise.all([bookingRepo, serviceRepo, barberRepo, galleryRepo, reviewRepo, messageRepo, settingsRepo].map((r) => r.reset())); setVersion((n) => n + 1); }, "Demo data restored.");
  return (<><Title title="Website settings" /><Form key={version} initial={version ? defaultSettings : settings} />
    <section className="mt-8 border border-red-400/40 p-5"><h2 className="text-xl">Reset demo data</h2><p className="mt-1 text-sm text-fog">Restores sample bookings, services, barbers, gallery, reviews and settings, and clears messages.</p><button className="btn btn-danger mt-3" onClick={() => setAsk(true)}>Reset everything</button></section>
    {ask && <Confirm title="Reset all demo data?" message="Every change and demo booking made in this browser will be lost." action="Reset" onClose={() => setAsk(false)} onConfirm={reset} />}
  </>);
}
