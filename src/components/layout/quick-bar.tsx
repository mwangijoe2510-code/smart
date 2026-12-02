"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp, CalendarCheck, MapPin, Scissors } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";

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
      {far && <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="rise fixed bottom-20 right-4 z-40 grid size-11 cursor-pointer place-items-center rounded-full border border-gold bg-ink text-gold lg:bottom-6"><ArrowUp className="size-5" /></button>}
      {!hidden && far && (
        <nav aria-label="Quick actions" className="rise fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1fr_1.6fr] border-t border-gold/60 bg-ink text-xs font-bold lg:hidden">
          <Link href="/services" className="flex flex-col items-center gap-1 py-2.5"><Scissors className="size-4 text-gold" />Prices</Link>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.location)}`} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5"><MapPin className="size-4 text-gold" />Directions</a>
          <Link href="/booking" className="flex items-center justify-center gap-2 bg-gold text-sm text-ink"><CalendarCheck className="size-4" />Book now</Link>
        </nav>
      )}
    </>
  );
}
