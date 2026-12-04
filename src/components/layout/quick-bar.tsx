"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp, CalendarCheck, MapPin, Phone, Scissors } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { telHref } from "@/lib/utils";

/** Thumb-reach actions on phones, plus back-to-top. */
export function QuickBar() {
  const path = usePathname();
  const { settings } = useSettings();
  const [far, setFar] = useState(false);
  useEffect(() => {
    const on = () => setFar(window.scrollY > 700);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const hidden = path === "/booking" || path === "/services";
  return (
    <>
      {far && <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="rise fixed bottom-20 right-4 z-40 grid size-11 cursor-pointer place-items-center rounded-full border border-brand bg-ink text-brand-light lg:bottom-6"><ArrowUp className="size-5" /></button>}
      {!hidden && far && (
        <nav aria-label="Quick actions" className="rise fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1fr_1.6fr] border-t border-brand/60 bg-ink text-xs font-bold lg:hidden">
          {telHref(settings.phone) ? <a href={telHref(settings.phone)} className="flex flex-col items-center gap-1 py-2.5"><Phone className="size-4 text-brand-light" />Call</a> : <Link href="/services" className="flex flex-col items-center gap-1 py-2.5"><Scissors className="size-4 text-brand-light" />Prices</Link>}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.location)}`} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5"><MapPin className="size-4 text-brand-light" />Directions</a>
          <Link href="/booking" className="flex items-center justify-center gap-2 bg-brand text-sm text-paper"><CalendarCheck className="size-4" />Book now</Link>
        </nav>
      )}
    </>
  );
}
