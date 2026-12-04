"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, formatDate, WEEKDAYS, weekday } from "@/lib/time";
import { cx } from "@/lib/utils";

export function Calendar({ today, max, value, enabled, onChange }: { today: string; max: string; value: string; enabled: (d: string) => boolean; onChange: (d: string) => void }) {
  const [month, setMonth] = useState((value || today).slice(0, 7));
  const first = `${month}-01`;
  const shift = (n: number) => { const [y, m] = month.split("-").map(Number); setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7)); };
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  return (
    <div className="panel max-w-md p-3 sm:p-4">
      <div className="flex items-center justify-between">
        <button type="button" className="btn btn-ghost btn-sm" aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)}><ChevronLeft className="size-4" /></button>
        <p aria-live="polite" className="display text-lg">{formatDate(first, { month: "long", year: "numeric" })}</p>
        <button type="button" className="btn btn-ghost btn-sm" aria-label="Next month" disabled={month >= max.slice(0, 7)} onClick={() => shift(1)}><ChevronRight className="size-4" /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => <span key={w} className="py-1 text-[11px] font-bold text-brand-light">{w}</span>)}
        {Array.from({ length: weekday(first) }, (_, i) => <span key={i} />)}
        {days.map((d) => { const ok = enabled(d); return (
          <button type="button" key={d} data-date={d} disabled={!ok} aria-pressed={value === d} aria-label={formatDate(d, { weekday: "long", day: "numeric", month: "long" })} onClick={() => onChange(d)}
            className={cx("aspect-square cursor-pointer rounded-[3px] text-sm font-semibold disabled:cursor-not-allowed disabled:text-steel/50", value === d ? "bg-brand text-paper" : ok ? "bg-smoke hover:outline hover:outline-1 hover:outline-brand-light" : "", d === today && value !== d && "ring-1 ring-brand")}>
            {Number(d.slice(8))}
          </button>); })}
      </div>
      <p className="mt-3 text-xs text-fog">Dates and times are in East Africa Time (Africa/Nairobi). Greyed dates have no open slot.</p>
    </div>
  );
}
