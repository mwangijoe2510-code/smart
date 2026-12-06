"use client";
import { cx } from "@/lib/utils";

const ORDER = ["Barbers", "Ladies", "Kids", "Colour", "Beauty", "Locs", "Hair care"];
export const categoriesOf = (list: { category?: string }[]) => {
  const have = new Set(list.map((s) => s.category || "Other"));
  return [...ORDER.filter((c) => have.has(c)), ...[...have].filter((c) => !ORDER.includes(c))];
};

/** Filter chips for the price list. "All" shows every service. */
export function CategoryTabs({ categories, value, onChange }: { categories: string[]; value: string; onChange: (c: string) => void }) {
  if (categories.length < 2) return null;
  return (
    <div role="group" aria-label="Service categories" className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {["All", ...categories].map((c) => {
        const on = (value || "All") === c;
        return <button key={c} type="button" aria-pressed={on} onClick={() => onChange(c === "All" ? "" : c)} className={cx("shrink-0 cursor-pointer rounded-[3px] border px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-colors", on ? "border-brand bg-brand text-paper" : "border-line text-fog hover:border-paper hover:text-paper")}>{c}</button>;
      })}
    </div>
  );
}
