"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, CircleCheck, Phone, XCircle } from "lucide-react";
import { useRepo, useSettings } from "@/hooks/use-repo";
import { api } from "@/lib/api";
import { barberSlots } from "@/lib/availability";
import { addDays, formatDate, formatTime, nairobiToday } from "@/lib/time";
import { cx, durationLabel, ksh, telHref } from "@/lib/utils";
import { availabilityRepo } from "@/services/booking-service";
import { barberRepo } from "@/services/barber-service";
import { Loading } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

interface View { id: string; reference: string; status: string; lines: { name: string }[]; date: string; time: string; durationMinutes: number; barberId: string; barberName: string; total: number; startingPrice: boolean; firstName: string }
interface Resp { booking: View; canChange: boolean; reason: string }

/** The customer's private page (link in their email): see, move or cancel their own booking. */
export function ManageBooking({ reference, token }: { reference: string; token: string }) {
  const [data, setData] = useState<Resp | null>(null), [error, setError] = useState("");
  const [mode, setMode] = useState<"" | "move" | "cancel">(""), [done, setDone] = useState<"" | "cancelled" | "moved">("");
  const [date, setDate] = useState(""), [time, setTime] = useState(""), [busyNow, setBusyNow] = useState(false);
  const run = useAction();
  const { settings } = useSettings();
  const { data: barbers } = useRepo(barberRepo);
  const { data: busy } = useRepo(availabilityRepo);
  const post = useCallback((body: object) => api<Resp>("/api/bookings/manage", { method: "POST", body: { ref: reference, token, ...body } }), [reference, token]);
  useEffect(() => { if (!reference || !token) { setError("This link is incomplete. Open it again from your email."); return; } post({ action: "view" }).then(setData).catch((e: Error) => setError(e.message)); }, [post, reference, token]);

  const b = data?.booking;
  const barber = barbers.find((x) => x.id === b?.barberId);
  const days = useMemo(() => {
    const out = new Map<string, string[]>();
    if (!b || !barber || mode !== "move") return out;
    const others = busy.filter((x) => x.id !== b.id), today = nairobiToday();
    for (let i = 0; i <= 30 && out.size < 14; i++) { const d = addDays(today, i); const s = barberSlots(barber, d, b.durationMinutes, others, settings.shopHours); if (s.length) out.set(d, s); }
    return out;
  }, [b, barber, busy, mode, settings.shopHours]);

  if (error) return <div role="alert" className="panel mx-auto max-w-lg p-6 text-center"><XCircle className="mx-auto size-10 text-brand-light" /><p className="mt-3">{error}</p><Link href="/booking" className="btn btn-primary mt-4">Make a new booking</Link></div>;
  if (!b || !data) return <Loading />;
  const call = telHref(settings.phone);
  if (done) return (
    <div role="status" className="panel mx-auto max-w-lg p-6 text-center"><CircleCheck className="mx-auto size-12 text-brand-light" strokeWidth={1.4} />
      <h2 className="mt-3 text-3xl">{done === "cancelled" ? "Booking cancelled" : "Booking moved"}</h2>
      <p className="mt-2 text-fog">{done === "cancelled" ? "We've told the shop. You're welcome to book again any time." : <>You are now booked for <strong className="text-paper">{formatDate(b.date)} at {formatTime(b.time)}</strong>. The shop will confirm the new time by phone or email.</>}</p>
      <Link href="/" className="btn btn-ghost mt-5">Back home</Link></div>
  );
  async function cancel() { setBusyNow(true); const ok = await run(() => post({ action: "cancel" }), "Booking cancelled."); setBusyNow(false); if (ok) setDone("cancelled"); }
  async function move() {
    setBusyNow(true);
    try { const r = await run(() => post({ action: "reschedule", date, time }), "Booking moved."); if (r) { const v = await post({ action: "view" }).catch(() => null); if (v) setData(v); setDone("moved"); } } finally { setBusyNow(false); }
  }
  const slots = days.get(date) ?? [];
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="border border-brand/70 p-1.5"><div className="border border-brand/25 bg-coal p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5"><div><p className="text-xs text-fog">Booking reference</p><p className="display text-3xl tracking-wider text-brand-light">{b.reference}</p></div><span className={cx("border px-3 py-1 text-xs font-bold uppercase", b.status === "cancelled" ? "border-steel text-fog" : "border-brand text-brand-light")}>{b.status === "pending" ? "Awaiting confirmation" : b.status}</span></div>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-fog">Hello</dt><dd className="font-bold">{b.firstName}</dd></div>
          <div><dt className="text-xs text-fog">Barber</dt><dd className="font-bold">{b.barberName}</dd></div>
          <div className="sm:col-span-2"><dt className="text-xs text-fog">Services</dt><dd className="font-bold">{b.lines.map((l) => l.name).join(", ")}</dd></div>
          <div><dt className="text-xs text-fog">When</dt><dd className="font-bold">{formatDate(b.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {formatTime(b.time)}</dd><dd className="text-xs text-fog">about {durationLabel(b.durationMinutes)}</dd></div>
          <div><dt className="text-xs text-fog">Estimated total</dt><dd className="display text-2xl text-brand-light">{b.startingPrice && "from "}{ksh(b.total)}</dd></div>
        </dl>
      </div></div>

      {!data.canChange ? (
        <div role="status" className="panel p-5 text-sm"><p>{data.reason}</p>{call && <a href={call} className="btn btn-primary mt-3"><Phone className="size-4" />Call {settings.phone}</a>}</div>
      ) : mode === "" ? (
        <div className="flex flex-wrap gap-3"><button className="btn btn-primary" onClick={() => setMode("move")}><CalendarClock className="size-4" />Move to another time</button><button className="btn btn-danger" onClick={() => setMode("cancel")}>Cancel booking</button></div>
      ) : mode === "cancel" ? (
        <div role="alertdialog" aria-label="Confirm cancellation" className="panel p-5"><p className="font-bold">Cancel this booking?</p><p className="mt-1 text-sm text-fog">The time will be released for other customers.</p><div className="mt-4 flex gap-3"><button className="btn btn-danger" disabled={busyNow} onClick={cancel}>{busyNow ? "Cancelling…" : "Yes, cancel it"}</button><button className="btn btn-ghost" onClick={() => setMode("")}>Keep my booking</button></div></div>
      ) : (
        <div className="panel p-5"><h2 className="text-2xl">Pick a new time with {b.barberName}</h2>
          {!days.size ? <p className="mt-3 text-sm text-fog">No free times were found online. Please call the shop.</p> : <>
            <p className="label mt-4">Day</p><div className="flex flex-wrap gap-2">{[...days.keys()].map((d) => <button key={d} type="button" aria-pressed={date === d} onClick={() => { setDate(d); setTime(""); }} className={cx("border px-3 py-2 text-sm font-bold", date === d ? "border-brand bg-brand text-paper" : "border-line hover:border-brand")}>{formatDate(d, { weekday: "short", day: "numeric", month: "short" })}</button>)}</div>
            {date && <><p className="label mt-4">Time</p><div className="flex flex-wrap gap-2">{slots.map((t) => <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={cx("border px-3 py-2 text-sm font-bold", time === t ? "border-brand bg-brand text-paper" : "border-line hover:border-brand")}>{formatTime(t)}</button>)}</div></>}
          </>}
          <div className="mt-5 flex gap-3"><button className="btn btn-primary" disabled={!date || !time || busyNow} onClick={move}>{busyNow ? "Saving…" : "Confirm new time"}</button><button className="btn btn-ghost" onClick={() => setMode("")}>Back</button></div>
          <p className="mt-3 text-xs text-fog">The shop will confirm the new time. Until then it shows as awaiting confirmation.</p>
        </div>
      )}
    </div>
  );
}
