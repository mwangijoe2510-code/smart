"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { galleryRepo } from "@/services/content-service";
import { GALLERY_CATEGORIES } from "@/types/content";
import { cx } from "@/lib/utils";
import { Photo } from "@/components/ui/photo";
import { Empty, Loading, Modal } from "@/components/ui/misc";

export function GalleryGrid({ preview }: { preview?: boolean }) {
  const { data, loading } = useRepo(galleryRepo);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = data.filter((g) => g.published && (cat === "All" || g.category === cat)).slice(0, preview ? 5 : undefined);
  const current = open === null ? null : list[open];
  const step = (n: number) => setOpen((i) => (i === null ? i : (i + n + list.length) % list.length));
  const touch = useRef(0);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  if (loading) return <Loading />;
  return (
    <>
      {!preview && (<div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">{["All", ...GALLERY_CATEGORIES].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={cx("btn btn-sm", cat === c ? "bg-brand text-paper" : "btn-ghost")}>{c}</button>)}</div>)}
      {!list.length ? <Empty title="No photos here yet">Try another category.</Empty> : (
        <ul className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-2 sm:auto-rows-[210px] lg:grid-cols-4">
          {list.map((g, i) => (
            <li key={g.id} className={cx((preview ? i === 0 : i % 7 === 0) && "col-span-2 row-span-2")}>
              <button onClick={() => setOpen(i)} className="group relative block size-full cursor-pointer text-left">
                <Photo src={g.image} alt={g.title} className="size-full" />
                <span className="absolute inset-x-0 bottom-0 border-t border-brand/50 bg-ink/85 px-3 py-2"><span className="block truncate text-sm font-bold group-hover:text-brand-light">{g.title}</span><span className="block text-[11px] text-brand-light">{g.category}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {current && (
        <Modal title={current.title} onClose={() => setOpen(null)} wide>
          <div onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}><Photo key={current.id} src={current.image} alt={current.title} eager className="rise aspect-[4/3]" /></div>
          <div className="mt-3 flex items-center justify-between"><button className="btn btn-ghost btn-sm" onClick={() => step(-1)}><ChevronLeft className="size-4" />Previous</button><span className="text-xs text-fog">{(open ?? 0) + 1} of {list.length} · {current.category}</span><button className="btn btn-ghost btn-sm" onClick={() => step(1)}>Next<ChevronRight className="size-4" /></button></div>
        </Modal>
      )}
    </>
  );
}
