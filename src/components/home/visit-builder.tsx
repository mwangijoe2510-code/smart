"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarClock, Check, Clock, Plus, RotateCcw, X } from "lucide-react";
import { useRepo, useSettings } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { barberRepo } from "@/services/barber-service";
import { availabilityRepo } from "@/services/booking-service";
import { describeSlot, nextSlot } from "@/lib/availability";
import { cx, durationLabel, ksh, priceLabel } from "@/lib/utils";
import { Avatar } from "@/components/barbers/avatar";
import { Photo } from "@/components/ui/photo";
import { Empty, Loading } from "@/components/ui/misc";
import { CategoryTabs, categoriesOf } from "@/components/services/category-tabs";

/** Interactive price board: browse services with photos and live availability, build a visit, book. */
export function VisitBuilder() {
  const { data, loading } = useRepo(serviceRepo);
  const { data: barbers } = useRepo(barberRepo);
  const { data: busy } = useRepo(availabilityRepo);
  const { settings } = useSettings();
  const shop = settings.shopHours;
  const [activeId, setActive] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [catPick, setCat] = useState<string | null>(null);
  const all = data.filter((s) => s.published);
  const cat = catPick ?? (all.some((s) => s.category === "Barbers") ? "Barbers" : ""); // start on the most-booked group; "All" is one tap away
  const list = cat ? all.filter((s) => (s.category || "Other") === cat) : all;
  const next = useMemo(() => Object.fromEntries(list.map((s) => [s.id, describeSlot(nextSlot(barbers, [s.id], s.durationMinutes, busy, undefined, shop))])), [list, barbers, busy, shop]);
  if (loading) return <Loading />;
  if (!list.length) return <Empty title="Services coming soon">Check back shortly.</Empty>;
  const active = list.find((s) => s.id === activeId) ?? list[0];
  const chosen = all.filter((s) => picked.includes(s.id));
  const minutes = chosen.reduce((n, s) => n + s.durationMinutes, 0), total = chosen.reduce((n, s) => n + s.price, 0);
  const toggle = (id: string) => { setActive(id); setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); };
  const team = barbers.filter((b) => b.active && b.available && b.serviceIds.includes(active.id));
  const nextAll = chosen.length ? describeSlot(nextSlot(barbers, chosen.map((s) => s.id), minutes, busy, undefined, shop)) : "";
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <div className="min-w-0"><CategoryTabs categories={categoriesOf(all)} value={cat} onChange={setCat} />
      <ul className="space-y-3">
        {list.map((s) => { const on = picked.includes(s.id), cur = active.id === s.id; return (
          <li key={s.id}>
            <button type="button" aria-pressed={on} onClick={() => toggle(s.id)} onMouseEnter={() => setActive(s.id)} onFocus={() => setActive(s.id)}
              className={cx("group grid w-full cursor-pointer grid-cols-[84px_1fr_auto] items-center gap-4 border p-2.5 pr-4 text-left transition-all sm:grid-cols-[104px_1fr_auto]", on ? "border-brand bg-brand/10" : cur ? "border-steel bg-coal" : "border-line bg-coal hover:border-steel")}>
              <Photo src={s.image} alt="" className="aspect-square" />
              <span className="min-w-0">
                <span className="display block truncate text-xl sm:text-2xl">{s.name}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fog"><span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{durationLabel(s.durationMinutes)}</span>{next[s.id] && <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5 text-brand-light" />Next: {next[s.id]}</span>}</span>
                <span className="display mt-1.5 block text-xl text-brand-light">{priceLabel(s.price, s.startingPrice)}</span>
              </span>
              <span aria-hidden className={cx("grid size-9 place-items-center rounded-full border transition-colors", on ? "border-brand bg-brand text-paper" : "border-steel text-fog group-hover:border-brand group-hover:text-paper")}>{on ? <Check className="size-5" strokeWidth={3} /> : <Plus className="size-5" />}</span>
            </button>
          </li>); })}
      </ul></div>

      <aside className="flex flex-col border border-brand/60 bg-coal lg:sticky lg:top-24">
        <Photo key={active.id} src={active.image} alt={active.name} className="rise aspect-[16/10]" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 text-2xl sm:text-3xl">{active.name}</h3><p className="display shrink-0 whitespace-nowrap text-xl sm:text-2xl text-brand-light">{priceLabel(active.price, active.startingPrice)}</p></div>
          <p className="mt-2 text-sm leading-relaxed text-fog">{active.description}</p>
          <dl className="mt-4 grid grid-cols-2 gap-px bg-line text-sm"><div className="bg-coal py-2 pr-3"><dt className="text-xs text-fog">Takes about</dt><dd className="font-bold">{durationLabel(active.durationMinutes)}</dd></div><div className="bg-coal py-2 pl-3"><dt className="text-xs text-fog">Next opening</dt><dd className="font-bold">{next[active.id] || "Ask the shop"}</dd></div></dl>
          {team.length > 0 && <div className="mt-4"><p className="text-xs font-bold uppercase tracking-widest text-fog">Done by</p><ul className="mt-2 flex flex-wrap gap-2">{team.map((b) => <li key={b.id} className="flex items-center gap-2 border border-line bg-smoke py-1 pl-1 pr-3 text-xs font-semibold"><Avatar barber={b} compact className="size-8 shrink-0 rounded-full" />{b.name}</li>)}</ul></div>}
        </div>
        <div aria-live="polite" className="border-t border-brand/50 p-5">
          {chosen.length ? (<>
            <ul className="mb-3 space-y-1 text-sm">{chosen.map((s) => <li key={s.id} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><button type="button" aria-label={`Remove ${s.name}`} onClick={() => setPicked(picked.filter((x) => x !== s.id))} className="cursor-pointer text-steel hover:text-paper"><X className="size-4" /></button>{s.name}</span><span className="text-fog">{priceLabel(s.price, s.startingPrice)}</span></li>)}</ul>
            <div className="flex items-end justify-between gap-3 border-t border-line pt-3"><div><p className="text-xs font-bold text-fog">Your visit</p><p className="text-sm">about {durationLabel(minutes)}{nextAll && <> · next {nextAll}</>}</p></div><p className="display text-4xl text-brand-light">{chosen.some((s) => s.startingPrice) && <span className="mr-1 text-base">from</span>}{ksh(total)}</p></div>
          </>) : <p className="text-sm text-fog">Tap services on the left to add them to your visit.</p>}
          <div className="mt-4 flex gap-2"><Link href={chosen.length ? `/booking?service=${chosen.map((s) => s.id).join(",")}` : "/booking"} className="btn btn-primary flex-1">{chosen.length ? "Book this visit" : "Start booking"}<ArrowRight className="size-4" /></Link>{chosen.length > 0 && <button type="button" className="btn btn-ghost" aria-label="Clear selection" onClick={() => setPicked([])}><RotateCcw className="size-4" /></button>}</div>
        </div>
      </aside>
    </div>
  );
}
