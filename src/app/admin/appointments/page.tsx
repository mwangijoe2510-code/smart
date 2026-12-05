"use client";
import { useState } from "react";
import { useRepo } from "@/hooks/use-repo";
import { bookingRepo, setBookingStatus } from "@/services/booking-service";
import { BOOKING_STATUSES, type Booking, type BookingStatus } from "@/types/booking";
import { formatDate, formatTime, nairobiToday } from "@/lib/time";
import { ksh } from "@/lib/utils";
import { kenyaPhone } from "@/lib/phone";
import { MessageCircle } from "lucide-react";
import { normalisePhone } from "@/lib/validation";
import { Badge, Title } from "@/components/dashboard/shared";
import { Confirm, Empty, Field, Loading, Modal } from "@/components/ui/misc";
import { Summary } from "@/components/booking/summary";
import { useAction } from "@/components/ui/toast";

export default function Appointments() {
  const { data, loading } = useRepo(bookingRepo);
  const [q, setQ] = useState(""); const [date, setDate] = useState(""); const [barber, setBarber] = useState(""); const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState(""); const [cancelId, setCancelId] = useState("");
  const run = useAction();
  if (loading) return <Loading />;
  const term = q.trim().toLowerCase();
  const phoneTerm = /^[\d\s+()-]+$/.test(term) ? normalisePhone(term) : "";
  const list = data.filter((b) => (!term || [b.reference, b.customer.name, b.customer.phone, b.customer.email, ...b.lines.map((l) => l.name)].join(" ").toLowerCase().includes(term) || (!!phoneTerm && normalisePhone(b.customer.phone).includes(phoneTerm)))
    && (!date || b.date === date) && (!barber || b.barberId === barber) && (!status || b.status === status)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const barberOptions = [...new Map(data.map((b) => [b.barberId, b.barberName])).entries()];
  const current = data.find((b) => b.id === openId);
  const change = (id: string, s: BookingStatus) => s === "cancelled" ? setCancelId(id) : run(() => setBookingStatus(id, s), (r) => `Marked ${s}.${r.emailed ? " Customer emailed." : ""}`);
  const select = (b: Booking) => <select aria-label={`Status for ${b.reference}`} className="field !w-auto !py-1.5 capitalize" value={b.status} onChange={(e) => change(b.id, e.target.value as BookingStatus)}>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>;
  const remind = (b: Booking) => { const p = kenyaPhone(b.customer.phone); if (!p || b.status === "cancelled" || b.status === "completed") return null; return <a className="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${p.slice(1)}?text=${encodeURIComponent(`Hello ${b.customer.name.split(" ")[0]}, a reminder from SMART B HAIR CLINIC: your appointment is on ${formatDate(b.date)} at ${formatTime(b.time)} (ref ${b.reference}). See you then!`)}`}><MessageCircle className="size-4" />WhatsApp reminder</a>; };
  const actions = (b: Booking) => <>{remind(b)}{b.status === "pending" && <button className="btn btn-primary btn-sm" onClick={() => change(b.id, "confirmed")}>Confirm</button>}{b.status === "confirmed" && <button className="btn btn-primary btn-sm" onClick={() => change(b.id, "completed")}>Complete</button>}{b.status !== "cancelled" && <button className="btn btn-danger btn-sm" onClick={() => setCancelId(b.id)}>Cancel</button>}</>;
  return (<>
    <Title title="Appointments" text={`${list.length} of ${data.length} shown`}><button className="btn btn-ghost btn-sm" onClick={() => setDate(nairobiToday())}>Today</button></Title>
    <div className="panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:items-end">
      <Field label="Search"><input type="search" className="field" placeholder="Name, phone, reference…" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
      <Field label="Date"><input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label="Barber"><select className="field" value={barber} onChange={(e) => setBarber(e.target.value)}><option value="">All barbers</option>{barberOptions.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></Field>
      <Field label="Status"><select className="field capitalize" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
      <button className="btn btn-ghost" onClick={() => { setQ(""); setDate(""); setBarber(""); setStatus(""); }}>Clear</button>
    </div>
    <div className="mt-4 space-y-3">{!list.length ? <Empty title="No matching appointments">Adjust or clear the filters.</Empty> : list.map((b) => (
      <article key={b.id} className="panel grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto] md:items-center">
        <div className="min-w-0"><p className="truncate font-bold">{b.customer.name}</p><p className="text-xs text-fog">{b.reference} · {b.customer.phone}</p><p className="mt-1 text-xs text-fog">{b.lines.map((l) => l.name).join(", ")}{b.reminderSentAt && " · reminder sent"}</p></div>
        <div className="text-sm"><p>{formatDate(b.date)} at {formatTime(b.time)}</p><p className="text-xs text-fog">{b.barberName} · <span className="text-brand-light">{ksh(b.total)}</span></p><p className="mt-1"><Badge status={b.status} /></p></div>
        <div className="flex flex-wrap items-center gap-2 md:max-w-[250px] md:justify-end"><button className="btn btn-ghost btn-sm" onClick={() => setOpenId(b.id)}>Details</button>{select(b)}{actions(b)}</div>
      </article>))}</div>
    {current && <Modal title={`Booking ${current.reference}`} onClose={() => setOpenId("")}><div className="mb-4 flex flex-wrap items-center gap-2"><Badge status={current.status} />{select(current)}{actions(current)}</div><Summary lines={current.lines} barber={current.barberName + (current.requestedAny ? " (customer chose any)" : "")} date={current.date} time={current.time} customer={current.customer} />
      {cancelId === current.id && <div role="alertdialog" className="mt-4 border border-red-400/50 p-3 text-sm">Cancel this appointment?<div className="mt-2 flex gap-2"><button className="btn btn-danger btn-sm" onClick={() => { run(() => setBookingStatus(current.id, "cancelled"), "Appointment cancelled."); setCancelId(""); }}>Yes, cancel it</button><button className="btn btn-ghost btn-sm" onClick={() => setCancelId("")}>Keep it</button></div></div>}</Modal>}
    {cancelId && !current && <Confirm title="Cancel appointment?" message="The time slot will open up again. The record is kept." action="Cancel appointment" onClose={() => setCancelId("")} onConfirm={() => run(() => setBookingStatus(cancelId, "cancelled"), "Appointment cancelled.")} />}
  </>);
}
