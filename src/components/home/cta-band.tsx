"use client";
import Link from "next/link";
import { Phone } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { telHref } from "@/lib/utils";

/** Poster-style red call-out over the shop floor. */
export function CtaBand() {
  const { settings: s } = useSettings();
  return (
    <section className="relative border-y border-brand bg-[url('/images/shop-chairs.jpg')] bg-cover bg-center">
      <div className="absolute inset-0 bg-ink/80" />
      <div className="wrap relative py-14 sm:py-20"><div className="callout max-w-2xl p-7 sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em]">Interested?</p>
        <h2 className="mt-2 text-5xl sm:text-6xl">Your chair is waiting</h2>
        <p className="mt-3 max-w-md text-white">Pick your services, barber and time in a few taps.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row"><Link href="/booking" className="btn btn-primary min-h-12 !bg-paper !text-brand-ink px-8 hover:!bg-ink hover:!text-paper">Book Appointment</Link>{telHref(s.phone) && <a href={telHref(s.phone)} className="btn min-h-12 border border-paper/70 px-6 hover:bg-paper hover:text-brand-ink"><Phone className="size-4" />Call {s.phone}</a>}</div>
      </div></div>
    </section>
  );
}
