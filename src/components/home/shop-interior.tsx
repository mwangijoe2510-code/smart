"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";
import { cx } from "@/lib/utils";

const TILES = [
  { src: IMAGES.floor, title: "The shop floor", note: "Red leather chairs, side by side", cls: "col-span-2 aspect-[4/5] md:col-span-5 md:row-span-2 md:aspect-auto" },
  { src: IMAGES.portraits, title: "The portrait wall", note: "Where the lounge meets the craft", cls: "col-span-1 aspect-square md:col-span-4 md:aspect-auto" },
  { src: IMAGES.wash, title: "Wash stations", note: "Comfort for the finishing touch", cls: "col-span-1 aspect-square md:col-span-3 md:row-span-2 md:aspect-auto" },
  { src: IMAGES.lounge, title: "The lounge", note: "Relax while you wait", cls: "col-span-2 aspect-[16/10] md:col-span-4 md:aspect-auto" },
];

/** A photo-led tour of the shop. Tap or click a picture to see it large. */
export function ShopInterior() {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % TILES.length)); if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o + TILES.length - 1) % TILES.length)); };
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden"; closeRef.current?.focus();
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 md:auto-rows-[220px] md:grid-cols-12 lg:auto-rows-[250px]">
        {TILES.map((t, i) => (
          <li key={t.title} className={cx("group relative min-h-0 overflow-hidden border border-line", t.cls)}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`View ${t.title} larger`} className="absolute inset-0 z-10 cursor-zoom-in" />
            <Photo src={t.src} alt={t.title} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 pt-12 sm:p-4 sm:pt-16">
              <p className="display text-sm leading-tight sm:text-lg">{t.title}</p>
              <p className="mt-0.5 hidden text-xs text-paper/80 sm:block">{t.note}</p>
              <span className="mt-2 block h-1 w-8 bg-brand transition-all duration-300 group-hover:w-14" />
            </div>
          </li>
        ))}
      </ul>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={TILES[open].title} className="fixed inset-0 z-[80] grid place-items-center bg-ink/95 p-3 sm:p-8" onClick={() => setOpen(null)}>
          <button ref={closeRef} type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-full border border-paper/40 bg-ink text-paper hover:bg-brand sm:right-6 sm:top-6"><X className="size-5" /></button>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TILES[open].src} alt={TILES[open].title} className="max-h-[78svh] w-auto max-w-full border border-brand object-contain" />
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm"><span><strong className="display text-lg">{TILES[open].title}</strong><span className="ml-3 text-fog">{TILES[open].note}</span></span><span className="shrink-0 text-xs text-fog">{open + 1} / {TILES.length} · use ← →</span></figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
