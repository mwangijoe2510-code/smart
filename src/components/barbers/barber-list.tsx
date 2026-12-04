"use client";
import Link from "next/link";
import { useRepo } from "@/hooks/use-repo";
import { barberRepo } from "@/services/barber-service";
import { serviceRepo } from "@/services/service-service";
import { useState } from "react";
import { addDays, formatDate, formatTime, nairobiToday, WEEKDAYS } from "@/lib/time";
import { barberSlots } from "@/lib/availability";
import { availabilityRepo } from "@/services/booking-service";
import type { Barber } from "@/types/barber";
import type { BusySlot } from "@/types/booking";
import { cx } from "@/lib/utils";
import { Empty, Loading } from "@/components/ui/misc";
import { Avatar } from "./avatar";

function nextOpening(b: Barber, minutes: number, bookings: BusySlot[]) {
  if (!b.available) return "";
  for (let i = 0; i < 14; i++) {
    const d = addDays(nairobiToday(), i), slot = barberSlots(b, d, minutes, bookings)[0];
    if (slot) return `${i === 0 ? "Today" : i === 1 ? "Tomorrow" : formatDate(d, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(slot)}`;
  }
  return "";
}

export function BarberList({ preview }: { preview?: boolean }) {
  const { data, loading } = useRepo(barberRepo);
  const { data: services } = useRepo(serviceRepo);
  const { data: bookings, loading: loadingBookings } = useRepo(availabilityRepo);
  const [filter, setFilter] = useState("");
  const list = data.filter((b) => b.active && (!preview || b.featured !== false) && (!filter || b.serviceIds.includes(filter))).slice(0, preview ? 6 : undefined);
  if (loading) return <Loading />;
  if (!list.length && !filter) return <Empty title="Barber profiles coming soon">You can still book with any available barber.</Empty>;
  const shortest = Math.min(...services.filter((s) => s.published && (!filter || s.id === filter)).map((s) => s.durationMinutes));
  return (
    <>
    {!preview && <div role="group" aria-label="Filter barbers by service" className="mb-8 flex flex-wrap gap-2">{[{ id: "", name: "All barbers" }, ...services.filter((s) => s.published)].map((s) => <button type="button" key={s.id} aria-pressed={filter === s.id} onClick={() => setFilter(s.id)} className={cx("btn btn-sm", filter === s.id ? "bg-brand text-paper" : "btn-ghost")}>{s.name}</button>)}</div>}
    {!list.length && <Empty title="No barber for this service yet">Try another service.</Empty>}
    <ul className={cx("grid gap-5", preview ? "md:grid-cols-3" : "lg:grid-cols-2")}>
      {list.map((b) => (
        <li key={b.id} className="panel flex flex-col transition-transform hover:-translate-y-1.5 hover:border-brand/70">
          <div className="relative"><Avatar barber={b} className={preview ? "aspect-[4/3]" : "aspect-[16/9]"} />{b.isSample && <span className="absolute left-3 top-3 bg-brand px-2 py-1 text-[11px] font-extrabold text-paper">SAMPLE PROFILE</span>}</div>
          <div className="flex flex-1 flex-col p-5">
            <h3 className="text-2xl">{b.name}</h3>
            <p className={cx("mt-1 text-xs font-bold", b.available ? "text-brand-light" : "text-fog")}>● {b.available ? "Taking bookings" : "Not taking bookings right now"}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">{b.specialties.map((x) => <li key={x} className="border border-brand/40 px-2 py-0.5 text-xs text-brand-light">{x}</li>)}</ul>
            {!preview && (<><p className="mt-4 text-sm leading-relaxed text-fog">{b.bio}</p>
              <dl className="mt-4 space-y-2 text-sm">{[
                ["Experience", b.experience], ["Services", services.filter((s) => s.published && b.serviceIds.includes(s.id)).map((s) => s.name).join(", ") || "To be assigned"],
                ["Schedule", `${b.workingDays.map((d) => WEEKDAYS[d]).join(", ") || "No days set"} · ${formatTime(b.hours.start)} to ${formatTime(b.hours.end)}`],
              ].map(([k, v]) => <div key={k} className="grid grid-cols-[110px_1fr] gap-3"><dt className="text-fog">{k}</dt><dd>{v}</dd></div>)}</dl></>)}
            {!loadingBookings && Number.isFinite(shortest) && nextOpening(b, shortest, bookings) && <p className="mt-4 border-t border-line pt-3 text-xs text-fog">Next opening: <strong className="text-paper">{nextOpening(b, shortest, bookings)}</strong></p>}
            <div className="mt-auto pt-5">{b.available ? <Link href={`/booking?barber=${b.id}${filter ? `&service=${filter}` : ""}`} className="btn btn-brand w-full">Book with this barber</Link> : <button disabled className="btn btn-ghost w-full">Unavailable</button>}</div>
          </div>
        </li>
      ))}
    </ul>
    </>
  );
}
