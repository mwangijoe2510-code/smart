"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { barberRepo } from "@/services/barber-service";
import { serviceRepo } from "@/services/service-service";
import { bookingRepo } from "@/services/booking-service";
import type { Barber } from "@/types/barber";
import { formatDate, formatTime, nairobiToday, toMinutes, WEEKDAYS } from "@/lib/time";
import { cx, uid } from "@/lib/utils";
import { ImageInput, Title, Toggle, validImage } from "@/components/dashboard/shared";
import { Confirm, Empty, Field, Loading, Modal } from "@/components/ui/misc";
import { Avatar } from "@/components/barbers/avatar";
import { useAction } from "@/components/ui/toast";

const blank = (): Barber => ({ id: "", name: "", bio: "", specialties: [], serviceIds: [], experience: "", image: "", workingDays: [1, 2, 3, 4, 5, 6], hours: { start: "09:00", end: "18:00" }, available: true, timeOff: [], active: true, isSample: false });

function Form({ initial, onClose }: { initial: Barber; onClose: () => void }) {
  const { data: services } = useRepo(serviceRepo);
  const [v, setV] = useState(initial);
  const [spec, setSpec] = useState(initial.specialties.join(", "));
  const [off, setOff] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const run = useAction();
  const flip = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!v.name.trim()) x.name = "Name is required.";
    if (!v.serviceIds.length) x.services = "Assign at least one service.";
    if (!v.workingDays.length) x.days = "Pick at least one working day.";
    if (!v.hours.start || !v.hours.end || toMinutes(v.hours.start) >= toMinutes(v.hours.end)) x.hours = "End time must be after start time.";
    if (!validImage(v.image)) x.image = "Use an http(s) link or upload a file.";
    setErr(x); if (Object.keys(x).length) return;
    const item = { ...v, name: v.name.trim(), specialties: spec.split(",").map((s) => s.trim()).filter(Boolean) };
    if (await run(() => initial.id ? barberRepo.update(initial.id, item) : barberRepo.create({ ...item, id: uid() }), "Barber profile saved.")) onClose();
  }
  const chip = (on: boolean) => cx("btn btn-sm", on ? "bg-brand text-paper" : "btn-ghost");
  return (<Modal title={initial.id ? "Edit barber" : "Add barber"} onClose={onClose} wide><form noValidate onSubmit={save} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" error={err.name}><input className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field><Field label="Experience"><input className="field" value={v.experience} onChange={(e) => setV({ ...v, experience: e.target.value })} /></Field></div>
    <Field label="Biography"><textarea className="field" rows={3} value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} /></Field>
    <Field label="Specialties (comma separated)"><input className="field" value={spec} onChange={(e) => setSpec(e.target.value)} /></Field>
    <ImageInput label="Profile image" value={v.image} onChange={(image) => setV((x) => ({ ...x, image }))} error={err.image} />
    <fieldset><legend className="label">Services offered</legend><div className="flex flex-wrap gap-2">{services.map((s) => <button type="button" key={s.id} aria-pressed={v.serviceIds.includes(s.id)} className={chip(v.serviceIds.includes(s.id))} onClick={() => setV({ ...v, serviceIds: flip(v.serviceIds, s.id) })}>{s.name}</button>)}</div>{err.services && <p role="alert" className="mt-1 text-xs text-red-300">{err.services}</p>}</fieldset>
    <fieldset><legend className="label">Working days</legend><div className="flex flex-wrap gap-2">{WEEKDAYS.map((d, i) => <button type="button" key={d} aria-pressed={v.workingDays.includes(i)} className={chip(v.workingDays.includes(i))} onClick={() => setV({ ...v, workingDays: flip(v.workingDays, i).sort() })}>{d}</button>)}</div>{err.days && <p role="alert" className="mt-1 text-xs text-red-300">{err.days}</p>}</fieldset>
    <div className="grid grid-cols-2 gap-3"><Field label="Starts" error={err.hours}><input type="time" className="field" value={v.hours.start} onChange={(e) => setV({ ...v, hours: { ...v.hours, start: e.target.value } })} /></Field><Field label="Ends"><input type="time" className="field" value={v.hours.end} onChange={(e) => setV({ ...v, hours: { ...v.hours, end: e.target.value } })} /></Field></div>
    <fieldset><legend className="label">Days off (specific dates)</legend><div className="flex gap-2"><input aria-label="Day off date" type="date" min={nairobiToday()} className="field" value={off} onChange={(e) => setOff(e.target.value)} /><button type="button" className="btn btn-ghost" disabled={!off} onClick={() => { setV({ ...v, timeOff: [...new Set([...v.timeOff, off])].sort() }); setOff(""); }}>Add</button></div><div className="mt-2 flex flex-wrap gap-2">{v.timeOff.map((d) => <button type="button" key={d} className="btn btn-ghost btn-sm" onClick={() => setV({ ...v, timeOff: v.timeOff.filter((x) => x !== d) })}>{formatDate(d)} ✕</button>)}</div></fieldset>
    <div className="flex flex-wrap gap-5"><Toggle label="Taking bookings" checked={v.available} onChange={(c) => setV({ ...v, available: c })} /><Toggle label="Featured on home page" checked={v.featured !== false} onChange={(c) => setV({ ...v, featured: c })} /><Toggle label="Active (shown on website)" checked={v.active} onChange={(c) => setV({ ...v, active: c })} /><Toggle label="Label as sample profile" checked={v.isSample} onChange={(c) => setV({ ...v, isSample: c })} /></div>
    <p className="text-xs text-fog">Schedule changes don&apos;t move existing bookings. Check Appointments after editing.</p>
    <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={onClose}>Close</button><button className="btn btn-primary">Save barber</button></div>
  </form></Modal>);
}

export default function Page() {
  const { data, loading } = useRepo(barberRepo);
  const { data: bookings } = useRepo(bookingRepo);
  const [edit, setEdit] = useState<Barber | null>(null);
  const [del, setDel] = useState<Barber | null>(null);
  const run = useAction();
  if (loading) return <Loading />;
  const openFor = (id: string) => bookings.filter((b) => b.barberId === id && b.date >= nairobiToday() && (b.status === "pending" || b.status === "confirmed")).length;
  return (<>
    <Title title="Barbers" text="Profiles, photos and schedules. Order and the Featured switch control the home page."><button className="btn btn-primary" onClick={() => setEdit(blank())}><Plus className="size-4" />Add barber</button></Title>
    <div className="grid gap-3 xl:grid-cols-2">{!data.length ? <Empty title="No barbers yet">Add a barber to open the booking calendar.</Empty> : data.map((b, i) => (
      <article key={b.id} className="panel p-4"><div className="flex gap-4"><button type="button" onClick={() => setEdit(b)} aria-label={`Change photo and profile for ${b.name}`} className="group relative shrink-0 cursor-pointer"><Avatar barber={b} className="size-16 [&_span]:text-xl" /><span className="absolute inset-x-0 bottom-0 bg-ink/85 py-0.5 text-center text-[10px] font-bold text-brand-light group-hover:bg-brand group-hover:text-paper">Change photo</span></button><div className="min-w-0"><p className="display text-lg">{b.name}</p><p className="text-xs text-fog">{b.workingDays.map((d) => WEEKDAYS[d]).join(", ")} · {formatTime(b.hours.start)} to {formatTime(b.hours.end)}</p><p className="mt-1 text-xs"><span className={b.active ? "text-brand-light" : "text-fog"}>{b.active ? "Active" : "Inactive"}</span> · <span className={b.available ? "text-brand-light" : "text-fog"}>{b.available ? "Taking bookings" : "Paused"}</span> · {openFor(b.id)} upcoming{b.featured !== false ? " · Featured" : ""}{b.isSample && <span className="text-brand-light"> · Sample</span>}</p></div></div>
        <div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-ghost btn-sm" onClick={() => run(() => barberRepo.update(b.id, { available: !b.available }), "Availability updated.")}>{b.available ? "Pause bookings" : "Resume bookings"}</button><button className="btn btn-ghost btn-sm" onClick={() => run(() => barberRepo.update(b.id, { active: !b.active }), b.active ? "Deactivated." : "Activated.")}>{b.active ? "Deactivate" : "Activate"}</button><button className="btn btn-ghost btn-sm" aria-label={`Move ${b.name} earlier`} disabled={i === 0} onClick={() => run(() => barberRepo.move(b.id, -1), "Order updated.")}>↑</button><button className="btn btn-ghost btn-sm" aria-label={`Move ${b.name} later`} disabled={i === data.length - 1} onClick={() => run(() => barberRepo.move(b.id, 1), "Order updated.")}>↓</button><button className="btn btn-ghost btn-sm" onClick={() => setEdit(b)}><Pencil className="size-3.5" />Edit</button><button className="btn btn-danger btn-sm" onClick={() => setDel(b)}><Trash2 className="size-3.5" />Delete</button></div>
      </article>))}</div>
    {edit && <Form initial={edit} onClose={() => setEdit(null)} />}
    {del && <Confirm title="Delete barber?" message={openFor(del.id) ? `${del.name} has ${openFor(del.id)} upcoming booking(s). Cancel them first, or deactivate the profile instead.` : `${del.name} will be removed. Past bookings keep the name.`} action={openFor(del.id) ? "Deactivate instead" : "Delete"} onClose={() => setDel(null)} onConfirm={() => openFor(del.id) ? run(() => barberRepo.update(del.id, { active: false }), "Deactivated.") : run(() => barberRepo.remove(del.id), "Barber deleted.")} />}
  </>);
}
