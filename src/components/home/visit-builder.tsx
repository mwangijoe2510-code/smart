"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Plus, RotateCcw } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { cx, durationLabel, ksh, priceLabel } from "@/lib/utils";
import { Photo } from "@/components/ui/photo";
import { Empty, Loading } from "@/components/ui/misc";

/** Interactive price board: preview a service, add it, watch the total, book. */
export function VisitBuilder() {
  const { data, loading } = useRepo(serviceRepo);
  const [activeId, setActive] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const list = data.filter((s) => s.published);
  if (loading) return <Loading />;
  if (!list.length) return <Empty title="Services coming soon">Check back shortly.</Empty>;
  const active = list.find((s) => s.id === activeId) ?? list[0];
  const chosen = list.filter((s) => picked.includes(s.id));
  const toggle = (id: string) => { setActive(id); setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); };
  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <div className="border border-brand/60 p-1.5"><ul className="leather h-full border border-brand/25 px-3 sm:px-6">
        {list.map((s) => { const on = picked.includes(s.id); return (
          <li key={s.id} className="border-b border-line last:border-0">
            <button type="button" aria-pressed={on} onClick={() => toggle(s.id)} onMouseEnter={() => setActive(s.id)} onFocus={() => setActive(s.id)} className="group flex w-full cursor-pointer items-center gap-3 py-5 text-left">
              <span aria-hidden className={cx("grid size-8 shrink-0 place-items-center rounded-full border transition-colors", on ? "border-brand bg-brand text-paper" : "border-steel group-hover:border-brand")}>{on ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}</span>
              <span className="min-w-0 flex-1"><span className="flex items-end gap-3"><span className={cx("display text-lg sm:text-2xl", active.id === s.id && "text-brand-light")}>{s.name}</span><span className="leader max-sm:invisible" /><span className="display whitespace-nowrap text-base text-brand-light sm:text-xl">{priceLabel(s.price, s.startingPrice)}</span></span><span className="mt-1 block text-xs text-fog">About {durationLabel(s.durationMinutes)}</span></span>
            </button>
          </li>); })}
      </ul></div>
      <div className="flex flex-col border border-line bg-coal">
        <div className="group relative"><Photo key={active.id} src={active.image} alt={active.name} className="rise aspect-[16/10]" /></div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-2xl">{active.name}</h3><p className="mt-2 text-sm leading-relaxed text-fog">{active.description}</p>
          <div aria-live="polite" className="mt-auto border-t border-brand/50 pt-4">
            <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold text-fog">Your visit</p><p className="text-sm">{chosen.length ? `${chosen.length} service${chosen.length > 1 ? "s" : ""} · about ${durationLabel(chosen.reduce((n, s) => n + s.durationMinutes, 0))}` : "Tap services to add them"}</p></div><p className="display text-3xl text-brand-light">{chosen.some((s) => s.startingPrice) && <span className="text-sm">From </span>}{ksh(chosen.reduce((n, s) => n + s.price, 0))}</p></div>
            <div className="mt-4 flex gap-2"><Link href={chosen.length ? `/booking?service=${chosen.map((s) => s.id).join(",")}` : "/booking"} className="btn btn-primary flex-1">{chosen.length ? "Book this visit" : "Start booking"}<ArrowRight className="size-4" /></Link>{chosen.length > 0 && <button type="button" className="btn btn-ghost" aria-label="Clear selection" onClick={() => setPicked([])}><RotateCcw className="size-4" /></button>}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
