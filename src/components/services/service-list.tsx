"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Clock, Plus } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { cx, durationLabel, ksh, priceLabel } from "@/lib/utils";
import { Photo } from "@/components/ui/photo";
import { Empty, Loading } from "@/components/ui/misc";
import { CategoryTabs, categoriesOf } from "./category-tabs";

export function ServiceList() {
  const { data, loading } = useRepo(serviceRepo);
  const [picked, setPicked] = useState<string[]>([]);
  const [cat, setCat] = useState("");
  const all = data.filter((s) => s.published);
  const list = cat ? all.filter((s) => (s.category || "Other") === cat) : all;
  const chosen = all.filter((s) => picked.includes(s.id));
  if (loading) return <Loading />;
  if (!list.length) return <Empty title="No services published yet">Please check back soon.</Empty>;
  return (
    <>
      <CategoryTabs categories={categoriesOf(all)} value={cat} onChange={setCat} />
      <ul className="divide-y divide-line border-y border-line">
        {list.map((s) => { const on = picked.includes(s.id); return (
          <li key={s.id} id={s.id} className="grid gap-5 py-8 md:grid-cols-[260px_1fr_auto] md:items-center">
            <Photo src={s.image} alt={s.name} className="aspect-[4/3] rounded-[3px]" />
            <div><h2 className="text-2xl">{s.name}</h2><p className="mt-2 max-w-lg text-sm leading-relaxed text-fog">{s.description}</p><p className="mt-3 flex items-center gap-1.5 text-xs text-fog"><Clock className="size-3.5 text-brand-light" />Estimated {durationLabel(s.durationMinutes)}</p></div>
            <div className="md:text-right"><p className="display text-2xl text-brand-light">{priceLabel(s.price, s.startingPrice)}</p>
              <div className="mt-3 flex gap-2 md:justify-end">
                <button aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])} className={cx("btn", on ? "btn-brand" : "btn-ghost")}>{on ? <Check className="size-4" /> : <Plus className="size-4" />}{on ? "Added" : "Add"}</button>
                <Link href={`/booking?service=${s.id}`} className="btn btn-primary">Book Now</Link>
              </div>
            </div>
          </li>); })}
      </ul>
      {chosen.length > 0 && (
        <div className="panel sticky bottom-3 z-30 mt-4 flex flex-wrap items-center justify-between gap-3 border-brand/60 p-4 shadow-2xl">
          <p className="text-sm">{chosen.length} selected · <strong className="text-paper">{chosen.some((s) => s.startingPrice) && "From "}{ksh(chosen.reduce((n, s) => n + s.price, 0))}</strong></p>
          <Link className="btn btn-primary" href={`/booking?service=${chosen.map((s) => s.id).join(",")}`}>Book selected</Link>
        </div>
      )}
    </>
  );
}
