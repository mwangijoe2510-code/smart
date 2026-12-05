"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Info, MessageCircle, Printer, Users } from "lucide-react";
import { useRepo, useSettings } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { barberRepo } from "@/services/barber-service";
import { availabilityRepo, createBooking, SlotTakenError } from "@/services/booking-service";
import { BOOKING_WINDOW_DAYS, canPerform, slotsFor } from "@/lib/availability";
import { addDays, formatDate, formatTime, nairobiToday, toMinutes } from "@/lib/time";
import { cx, durationLabel, ksh, priceLabel } from "@/lib/utils";
import { validateCustomer, whatsappLink, type Errors } from "@/lib/validation";
import type { Booking, CustomerDetails } from "@/types/booking";
import { Empty, Field, Loading } from "@/components/ui/misc";
import { Avatar } from "@/components/barbers/avatar";
import { useToast } from "@/components/ui/toast";
import { Calendar } from "./calendar";
import { Summary } from "./summary";

const STEPS = ["Services", "Barber", "Date", "Time", "Details", "Review"];
const TITLES = ["Choose your services", "Choose your barber", "Pick a date", "Pick a time", "Your details", "Check your booking"];
const noCustomer: CustomerDetails = { name: "", phone: "", email: "", notes: "" };

function Honest() {
  return (<p className="flex gap-3 border border-brand/60 bg-brand/10 p-3 text-sm"><Info className="mt-0.5 size-4 shrink-0 text-brand-light" /><span>Your request goes straight to SMART B HAIR CLINIC. It is <strong>confirmed once the shop replies</strong> by phone or email.</span></p>);
}

export function Wizard() {
  const params = useSearchParams();
  const toast = useToast();
  const { data: allServices, loading: l1 } = useRepo(serviceRepo);
  const { data: barbers, loading: l2 } = useRepo(barberRepo);
  const { data: bookings, loading: l3 } = useRepo(availabilityRepo);
  const services = allServices.filter((s) => s.published);

  const [step, setStep] = useState(0);
  const [ids, setIds] = useState<string[]>(() => params.get("service")?.split(",").filter(Boolean) ?? []);
  const [barberId, setBarberId] = useState(params.get("barber") ?? "any");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [customer, setCustomer] = useState(noCustomer);
  const [errors, setErrors] = useState<Errors<CustomerDetails>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => { if (moved.current) top.current?.scrollIntoView({ block: "start" }); }, [step, done]);

  const chosen = services.filter((s) => ids.includes(s.id));
  const chosenIds = chosen.map((s) => s.id);
  const duration = chosen.reduce((n, s) => n + s.durationMinutes, 0);
  const total = chosen.reduce((n, s) => n + s.price, 0);
  const from = chosen.some((s) => s.startingPrice);
  const eligible = barbers.filter((b) => chosen.length > 0 && canPerform(b, chosenIds));
  // A barber who can't do the current selection falls back to "any".
  const barberChoice = barberId === "any" || eligible.some((b) => b.id === barberId) ? barberId : "any";
  const unmatched = barberId !== "any" && chosen.length > 0 && barberChoice === "any" ? barbers.find((b) => b.id === barberId) : undefined;
  const { settings } = useSettings();
  const today = nairobiToday();
  const max = addDays(today, BOOKING_WINDOW_DAYS);
  const open = useMemo(() => {
    const m = new Map<string, string[]>();
    if (step < 2) return m;
    for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++) { const d = addDays(today, i); const s = slotsFor(barberChoice, barbers, chosenIds, d, duration, bookings, settings.shopHours); if (s.length) m.set(d, s); }
    return m;
  }, [step, barberChoice, barbers, chosenIds.join(), duration, bookings, today, settings.shopHours]); // eslint-disable-line react-hooks/exhaustive-deps
  const slots = open.get(date) ?? [];
  const barberName = barberChoice === "any" ? "Any available barber" : barbers.find((b) => b.id === barberChoice)?.name ?? "";

  const go = (n: number) => { moved.current = true; setMessage(""); setStep(n); };

  function next() {
    if (step === 0 && !chosen.length) return setMessage("Select at least one service.");
    if (step === 1 && !eligible.length) return setMessage("No barber can currently do all of these together. Adjust your services.");
    if (step === 2 && !open.has(date)) return setMessage("Choose an available date.");
    if (step === 3 && !slots.includes(time)) return setMessage("Choose an available time.");
    if (step === 4) { const e = validateCustomer(customer); setErrors(e); if (Object.keys(e).length) return setMessage("Please fix the highlighted fields."); }
    go(step + 1);
  }
  async function confirm() {
    setBusy(true); setMessage("");
    try {
      const b = await createBooking({ serviceIds: chosenIds, barberId: barberChoice, date, time, customer });
      moved.current = true; setDone(b); toast("Booking request sent.");
    } catch (e) {
      if (e instanceof SlotTakenError) { setTime(""); go(3); }
      setMessage(e instanceof Error ? e.message : "Could not send the booking.");
    } finally { setBusy(false); }
  }
  function restart() { setDone(null); setIds([]); setBarberId("any"); setDate(""); setTime(""); setCustomer(noCustomer); go(0); }


  if (l1 || l2 || l3) return <Loading text="Preparing booking…" />;

  if (done) {
    // Reflect admin status changes made after confirming.
    const live = done;
    const whatsapp = whatsappLink(settings.whatsapp, [
      `Hello ${settings.businessName}, I'd like to request an appointment.`, `Ref: ${done.reference}`, `Name: ${done.customer.name}`, `Phone: ${done.customer.phone}`,
      `Services: ${done.lines.map((l) => l.name).join(", ")}`, `Barber: ${done.requestedAny ? "Any available" : done.barberName}`,
      `When: ${formatDate(done.date)} at ${formatTime(done.time)} (EAT)`, `Estimate: ${done.lines.some((l) => l.startingPrice) ? "From " : ""}${ksh(done.total)}`,
      ...(done.customer.notes ? [`Notes: ${done.customer.notes}`] : []), "Please confirm if this time is available.",
    ].join("\n"));
    return (
      <div ref={top} className="rise mx-auto max-w-2xl scroll-mt-24">
        <div className="text-center"><CircleCheck className="mx-auto size-14 text-brand-light" strokeWidth={1.4} /><h2 className="mt-3 text-3xl">Request received</h2><p className="mt-2 text-fog">Thank you, {done.customer.name.split(" ")[0]}. {done.shopNotified ? "The shop has been notified." : "Your request is saved with the shop."}{done.customer.email ? " A receipt is on its way to your email." : ""}</p></div>
        <div className="mt-6"><Honest /></div>
        <div className="mt-6 border border-brand/70 p-1.5"><div className="border border-brand/25 bg-coal p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5"><div><p className="text-xs text-fog">Booking reference</p><p data-testid="reference" className="display text-3xl tracking-wider text-brand-light">{done.reference}</p></div><div className="text-right"><p className="text-xs text-fog">Status</p><p className="mt-1 border border-brand-light/60 px-3 py-1 text-sm font-bold capitalize text-brand-light">{live.status === "pending" ? "Awaiting confirmation" : live.status}</p></div></div>
          <Summary lines={done.lines} barber={done.requestedAny ? `${done.barberName} (assigned from "Any available")` : done.barberName} date={done.date} time={done.time} customer={done.customer} />
        </div></div>
        {done.manageToken && <p className="mt-6 text-center text-sm text-fog print:hidden">Plans changed? <Link className="font-bold text-brand-light underline" href={`/booking/manage?ref=${done.reference}&t=${encodeURIComponent(done.manageToken)}`}>Change or cancel this booking</Link>. The link is also in your email.</p>}
        {whatsapp && <div className="mt-6 border border-brand/60 p-4 text-center print:hidden"><p className="text-sm text-fog">Want a faster reply? You can also send these details to the shop on WhatsApp.</p><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-3"><MessageCircle className="size-4" />Send request on WhatsApp</a></div>}
        <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden"><button className="btn btn-brand" onClick={() => window.print()}><Printer className="size-4" />Print or save</button><button className="btn btn-primary" onClick={restart}>Book another</button><Link href="/" className="btn btn-ghost">Back home</Link></div>
      </div>
    );
  }
  if (!services.length) return <Empty title="Booking is closed">No services are published right now.</Empty>;

  const bind = (k: keyof CustomerDetails) => ({ className: "field", value: customer[k], "aria-invalid": !!errors[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setCustomer({ ...customer, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); } });
  const option = (on: boolean) => cx("w-full cursor-pointer rounded-[4px] border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45", on ? "border-brand bg-brand/10" : "border-line bg-coal hover:border-steel");
  const tick = (on: boolean) => <span aria-hidden className={cx("grid size-6 shrink-0 place-items-center rounded-[3px] border", on ? "border-brand bg-brand text-paper" : "border-steel")}>{on && <Check className="size-4" strokeWidth={3} />}</span>;

  return (
    <div ref={top} className="scroll-mt-24">
      <Honest />
      <ol aria-label="Booking progress" className="my-7 grid grid-cols-6 gap-1.5">
        {STEPS.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined}><button type="button" disabled={i >= step} onClick={() => go(i)} className="block w-full text-left enabled:cursor-pointer"><span className={cx("block h-1", i < step ? "bg-brand" : i === step ? "bg-brand" : "bg-line")} /><span className={cx("mt-2 hidden text-xs font-bold sm:block", i === step ? "text-brand-light" : i < step ? "text-paper" : "text-steel")}>{i + 1}. {s}</span></button></li>)}
      </ol>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <p className="text-xs font-bold text-fog sm:hidden">Step {step + 1} of 6</p>
          <h2 className="mb-5 text-3xl">{TITLES[step]}</h2>

          {step === 0 && <ul className="space-y-3">{services.map((s) => { const on = ids.includes(s.id); return <li key={s.id}><button type="button" aria-pressed={on} onClick={() => { setIds(on ? ids.filter((x) => x !== s.id) : [...ids, s.id]); setTime(""); setDate(""); setMessage(""); }} className={cx(option(on), "flex items-center gap-4")}>{tick(on)}<span className="min-w-0 flex-1"><span className="display block text-lg">{s.name}</span><span className="text-xs text-fog">About {durationLabel(s.durationMinutes)}</span></span><span className="text-right text-sm font-bold text-brand-light">{priceLabel(s.price, s.startingPrice)}</span></button></li>; })}</ul>}

          {step === 1 && (<>
            {unmatched && <p className="mb-3 text-sm text-brand-light">{unmatched.name} can&apos;t take this selection, so &quot;Any available&quot; is chosen.</p>}
            <ul className="grid gap-3 sm:grid-cols-2">
              <li><button type="button" aria-pressed={barberChoice === "any"} disabled={!eligible.length} onClick={() => { setBarberId("any"); setTime(""); setDate(""); }} className={cx(option(barberChoice === "any"), "flex h-full items-center gap-3")}><span className="grid size-14 shrink-0 place-items-center rounded-full border border-brand/60"><Users className="size-6 text-brand-light" /></span><span className="flex-1"><span className="display block text-lg">Any Available Barber</span><span className="text-xs text-fog">Most open times</span></span>{tick(barberChoice === "any")}</button></li>
              {barbers.filter((b) => b.active).map((b) => { const ok = eligible.some((x) => x.id === b.id); const on = barberChoice === b.id; return <li key={b.id}><button type="button" aria-pressed={on} disabled={!ok} onClick={() => { setBarberId(b.id); setTime(""); setDate(""); }} className={cx(option(on), "flex h-full items-center gap-3")}><Avatar barber={b} className="size-14 shrink-0 rounded-full [&_span]:h-full [&_span]:text-xl" /><span className="min-w-0 flex-1"><span className="display block text-lg">{b.name}</span><span className="block text-xs text-fog">{ok ? b.specialties.join(", ") : b.available ? "Doesn't offer all selected services" : "Not taking bookings"}</span>{b.isSample && <span className="text-[10px] font-extrabold text-brand-light">SAMPLE</span>}</span>{tick(on)}</button></li>; })}
            </ul></>)}

          {step === 2 && (open.size ? <Calendar today={today} max={max} value={open.has(date) ? date : ""} enabled={(d) => open.has(d)} onChange={(d) => { setDate(d); setTime(""); setMessage(""); }} /> : <Empty title="No open dates">This selection ({durationLabel(duration)}) doesn&apos;t fit any schedule. Try fewer services or another barber.</Empty>)}

          {step === 3 && (<><p className="mb-4 text-sm text-fog">{date && formatDate(date, { weekday: "long", day: "numeric", month: "long" })} · each time allows {durationLabel(duration)}.</p>
            {slots.length ? ([["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]] as const).map(([label, a, z]) => { const group = slots.filter((s) => toMinutes(s) >= a && toMinutes(s) < z); return group.length ? <fieldset key={label} className="mb-5"><legend className="mb-2 text-sm font-bold text-brand-light">{label}</legend><div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{group.map((s) => <button type="button" data-slot={s} key={s} aria-pressed={time === s} onClick={() => { setTime(s); setMessage(""); }} className={cx("btn px-1", time === s ? "bg-brand text-paper" : "btn-ghost")}>{formatTime(s)}</button>)}</div></fieldset> : null; }) : <Empty title="No times left">Go back and choose another date.</Empty>}</>)}

          {step === 4 && (<form id="details" noValidate onSubmit={(e) => { e.preventDefault(); next(); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name *" error={errors.name}><input name="name" autoComplete="name" {...bind("name")} /></Field>
            <Field label="Phone number *" error={errors.phone}><input name="phone" type="tel" autoComplete="tel" placeholder="07XX XXX XXX" {...bind("phone")} /></Field>
            <div className="sm:col-span-2"><Field label="Email (optional)" error={errors.email}><input name="email" type="email" autoComplete="email" {...bind("email")} /></Field></div>
            <p className="text-xs text-fog sm:col-span-2">We use your details only to handle your booking and contact you about it. <Link href="/privacy" className="underline">Privacy</Link></p>
            <div className="sm:col-span-2"><Field label="Additional notes (optional)" error={errors.notes}><textarea name="notes" rows={3} maxLength={500} {...bind("notes")} /></Field></div>
            <p className="text-xs text-fog sm:col-span-2">No account needed.</p>
          </form>)}

          {step === 5 && <div className="panel p-5"><Summary lines={chosen.map((s) => ({ serviceId: s.id, name: s.name, price: s.price, startingPrice: s.startingPrice, durationMinutes: s.durationMinutes }))} barber={barberName} date={date} time={time} customer={customer} /></div>}

          {message && <p role="alert" className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">{message}</p>}
          <div className="mt-7 flex justify-between gap-3">
            {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}><ArrowLeft className="size-4" />Back</button> : <span />}
            {step === 4 ? <button key="review" form="details" className="btn btn-primary">Review booking<ArrowRight className="size-4" /></button>
              : step === 5 ? <button key="confirm" type="button" className="btn btn-primary" disabled={busy} onClick={confirm}>{busy ? "Sending…" : "Send booking request"}</button>
              : <button key="next" type="button" className="btn btn-primary" onClick={next}>Continue<ArrowRight className="size-4" /></button>}
          </div>
        </div>
        <aside aria-label="Your selection" className="panel h-fit p-5 lg:sticky lg:top-24">
          <h3 className="text-xl text-brand-light">Your visit</h3>
          {!chosen.length ? <p className="mt-3 text-sm text-fog">No services selected yet.</p> : <ul className="mt-3 space-y-2 text-sm">{chosen.map((s) => <li key={s.id} className="flex justify-between gap-3"><span>{s.name}</span><span className="whitespace-nowrap text-fog">{priceLabel(s.price, s.startingPrice)}</span></li>)}</ul>}
          {chosen.length > 0 && <p className="mt-3 text-xs text-fog">{durationLabel(duration)}{step > 0 && ` · ${barberName}`}{date && step > 1 && ` · ${formatDate(date, { day: "numeric", month: "short" })}`}{time && step > 2 && ` · ${formatTime(time)}`}</p>}
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3"><span className="text-sm">Total</span><span data-testid="total" className="display text-2xl text-brand-light">{from && "From "}{ksh(total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
