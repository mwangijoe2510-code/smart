"use client";
import Link from "next/link";
import { useRepo, useSettings } from "@/hooks/use-repo";
import { barberRepo } from "@/services/barber-service";
import { serviceRepo } from "@/services/service-service";
import { useState } from "react";
import { formatTime, WEEKDAYS } from "@/lib/time";
import { CalendarClock, Clock } from "lucide-react";
import { describeSlot, nextSlot } from "@/lib/availability";
import { availabilityRepo } from "@/services/booking-service";
import { cx, priceLabel } from "@/lib/utils";
import { Empty, Loading } from "@/components/ui/misc";
import { Avatar } from "./avatar";

export function BarberList({ preview }: { preview?: boolean }) {
  const { data, loading } = useRepo(barberRepo);
  const { data: services } = useRepo(serviceRepo);
  const { data: bookings, loading: loadingBookings } = useRepo(availabilityRepo);
  const { settings } = useSettings();
  const [filter, setFilter] = useState("");
  const list = data.filter((b) => b.active && (!preview || b.featured !== false) && (!filter || b.serviceIds.includes(filter))).slice(0, preview ? 6 : undefined);
  if (loading) return <Loading />;
  if (!list.length && !filter) return <Empty title="Barber profiles coming soon">You can still book with any available barber.</Empty>;
  return (
    <>
    {!preview && <div role="group" aria-label="Filter barbers by service" className="mb-8 flex flex-wrap gap-2">{[{ id: "", name: "All barbers" }, ...services.filter((s) => s.published)].map((s) => <button type="button" key={s.id} aria-pressed={filter === s.id} onClick={() => setFilter(s.id)} className={cx("btn btn-sm", filter === s.id ? "bg-brand text-paper" : "btn-ghost")}>{s.name}</button>)}</div>}
    {!list.length && <Empty title="No barber for this service yet">Try another service.</Empty>}
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((b) => {
        const offered = services.filter((s) => s.published && b.serviceIds.includes(s.id));
        const open = b.available ? describeSlot(nextSlot(data, offered.map((s) => s.id).slice(0, 1), Math.min(...offered.map((s) => s.durationMinutes), 30), bookings, b.id, settings.shopHours)) : "";
        const exp = /to be confirmed/i.test(b.experience) ? "" : b.experience;
        return (
        <li key={b.id} className="group flex flex-col overflow-hidden border border-line bg-coal transition-all duration-300 hover:-translate-y-1.5 hover:border-brand">
          <div className="relative overflow-hidden">
            <Avatar barber={b} className="aspect-[4/3] sm:aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.03]" />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink to-transparent" />
            {b.isSample && <span className="absolute left-3 top-3 bg-brand px-2 py-1 text-[11px] font-extrabold text-paper">SAMPLE PROFILE</span>}
            {exp && <span className="absolute right-3 top-3 border border-paper/40 bg-ink/70 px-2 py-1 text-[11px] font-bold backdrop-blur">{exp}</span>}
            <div className="absolute inset-x-0 bottom-0 p-4"><h3 className="text-3xl leading-none">{b.name}</h3><p className={cx("mt-1.5 text-xs font-bold", b.available ? "text-paper" : "text-fog")}>● {b.available ? "Taking bookings" : "Not taking bookings right now"}</p></div>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-5">
            {b.specialties.length > 0 && <ul className="flex flex-wrap gap-1.5">{b.specialties.map((x) => <li key={x} className="border border-brand/40 px-2 py-0.5 text-xs text-paper">{x}</li>)}</ul>}
            {!preview && <p className="text-sm leading-relaxed text-fog">{b.bio}</p>}
            {offered.length > 0 && <div><p className="text-xs font-bold uppercase tracking-widest text-fog">Offers</p><ul className="mt-2 space-y-1 text-sm">{offered.slice(0, preview ? 4 : 8).map((s) => <li key={s.id} className="flex items-end gap-2"><span>{s.name}</span><span className="leader" /><span className="shrink-0 whitespace-nowrap font-bold text-paper">{priceLabel(s.price, s.startingPrice)}</span></li>)}</ul></div>}
            <div><p className="text-xs font-bold uppercase tracking-widest text-fog">Works</p>
              <ul className="mt-2 flex gap-1" aria-label={b.workingDays.map((d) => WEEKDAYS[d]).join(", ") || "No days set"}>{WEEKDAYS.map((d, i) => <li key={d} title={d} aria-hidden className={cx("grid size-8 place-items-center border text-[11px] font-bold", b.workingDays.includes(i) ? "border-brand bg-brand/15 text-paper" : "border-line text-steel")}>{d[0]}</li>)}</ul>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-fog"><Clock className="size-3.5" />{formatTime(b.hours.start)} to {formatTime(b.hours.end)}</p></div>
            {!loadingBookings && open && <p className="flex items-center gap-1.5 border-t border-line pt-3 text-xs text-fog"><CalendarClock className="size-4 text-brand-light" />Next opening: <strong className="text-paper">{open}</strong></p>}
            <div className="mt-auto pt-1">{b.available ? <Link href={`/booking?barber=${b.id}${filter ? `&service=${filter}` : ""}`} className="btn btn-brand w-full">Book with {b.name.split(" ")[0] === "Sample" ? "this barber" : b.name.split(" ")[0]}</Link> : <button disabled className="btn btn-ghost w-full">Unavailable</button>}</div>
          </div>
        </li>);
      })}
    </ul>
    </>
  );
}
