"use client";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/lib/utils";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";

const steps = [
  ["Pick your services", "Choose one or several. The total in Kenyan Shillings updates as you go.", IMAGES.tools],
  ["Choose your barber", "Select a particular barber, or Any Available Barber for the most open times.", IMAGES.chairs],
  ["Set date and time", "Only slots long enough for your whole visit are offered, in Eldoret time.", IMAGES.interior],
  ["Confirm your details", "A name and phone number are enough. No account. You get a reference on screen.", IMAGES.chair],
] as const;

export function Steps() {
  const [i, setI] = useState(0);
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <ol className="space-y-2">{steps.map(([title, text], n) => (
        <li key={title}><button type="button" aria-expanded={i === n} onClick={() => setI(n)} className={cx("flex w-full cursor-pointer gap-4 border-l-4 p-4 text-left transition-colors", i === n ? "border-brand-ink bg-ink text-paper" : "border-ink/15 hover:border-brand-ink")}>
          <span className={cx("display text-3xl", i === n ? "text-brand-light" : "text-brand-ink")}>{n + 1}</span>
          <span><span className="display block text-xl">{title}</span>{i === n && <span className="rise mt-1 block text-sm leading-relaxed text-fog">{text}</span>}</span>
        </button></li>))}</ol>
      <div><Photo key={i} src={steps[i][2]} alt="" className="rise aspect-[4/3] border-4 border-ink" /><Link href="/booking" className="btn mt-4 w-full bg-ink text-paper hover:bg-smoke">Book Appointment</Link></div>
    </div>
  );
}
