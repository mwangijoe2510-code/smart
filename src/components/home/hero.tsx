"use client";
import Link from "next/link";
import { useState } from "react";
import { Lightbulb, LightbulbOff, Sparkles } from "lucide-react";
import bulbs from "@/data/sign-bulbs.json";
import { cx } from "@/lib/utils";
import { Description } from "./intro";

/** The shop scene with a working light-up SMART B sign. Bulb positions match the 2000x1500 picture. */
export function Hero() {
  const [on, setOn] = useState(true);
  const [chase, setChase] = useState(false);
  const party = () => { setOn(true); setChase(true); window.setTimeout(() => setChase(false), 3300); };
  return (
    <section aria-label="Welcome" className="relative bg-ink xl:[--h:clamp(560px,calc(100svh-82px),52vw)] xl:[--w:min(72vw,calc(var(--h)*1.49))]">
      <div className="relative aspect-square overflow-hidden sm:aspect-[16/11] xl:aspect-auto xl:h-(--h)">
        {/* stage keeps the picture and bulbs locked together at every size */}
        <div className="absolute left-0 top-0 aspect-[4/3] w-[133%] sm:w-full xl:w-(--w)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-shop.jpg" alt="Barbershop with three black barber chairs, a leather wall and a SMART B sign in lights" width={2000} height={1500} fetchPriority="high" className="stage-img absolute inset-0 size-full" style={{ filter: on ? "none" : "brightness(.22) saturate(.5)" }} />
          <svg aria-hidden viewBox="0 0 2000 1500" className={cx("pointer-events-none absolute inset-0 size-full transition-opacity duration-500", chase && "chase", !on && "opacity-0")}>
            <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffffff" /><stop offset=".28" stopColor="#ffd6d0" /><stop offset=".5" stopColor="#ff5448" stopOpacity=".55" /><stop offset="1" stopColor="#ff2020" stopOpacity="0" /></radialGradient></defs>
            {(bulbs as number[][]).map(([x, y, letter], i) => <circle key={i} className="bulb" cx={x} cy={y} r={18} fill="url(#glow)" style={{ animationDelay: chase ? `${(i % 4) * 0.22}s` : `${0.3 + letter * 0.22 + (i % 5) * 0.03}s, ${(i % 11) * 0.4}s` }} />)}
            {on && [178, 691, 1193].map((x) => <ellipse key={x} cx={x} cy={366} rx={95} ry={26} fill="url(#glow)" opacity={0.55} />)}
          </svg>
          <button type="button" onClick={party} aria-label="Make the sign flash" className="absolute left-[8%] top-[5%] h-[13%] w-[57%] cursor-pointer" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden bg-[linear-gradient(90deg,transparent,var(--color-ink)_calc(var(--w)*0.34),var(--color-ink))] xl:left-[calc(var(--w)*0.64)] xl:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink to-transparent xl:hidden" />
        <div className="absolute bottom-3 right-3 z-10 flex gap-2 xl:bottom-5 xl:left-5 xl:right-auto">
          <button type="button" onClick={party} className="btn btn-sm border border-brand/60 bg-ink/85 text-brand-light hover:bg-brand hover:text-paper"><Sparkles className="size-3.5" />Flash sign</button>
          <button type="button" aria-pressed={on} onClick={() => setOn(!on)} className="btn btn-sm border border-brand/60 bg-ink/85 text-brand-light hover:bg-brand hover:text-paper">{on ? <Lightbulb className="size-3.5" /> : <LightbulbOff className="size-3.5" />}{on ? "Lights on" : "Lights off"}</button>
        </div>
      </div>
      <div className="wrap relative pb-12 pt-2 xl:absolute xl:right-0 xl:top-1/2 xl:mx-0 xl:w-[min(42%,560px)] xl:-translate-y-1/2 xl:p-0 xl:pr-8">
        <div className="rise"><p className="eyebrow">Hair clinic for smart people · Eldoret</p>
        <h1 className="mt-3 text-[3.1rem] leading-[1.02] sm:text-7xl xl:text-[3.4rem] min-[1440px]:text-7xl">Look sharp.<br /><span className="text-brand">Feel confident.</span></h1>
        <p className="mt-4 max-w-xl leading-relaxed text-paper/85"><Description /></p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Link href="/booking" className="btn btn-primary min-h-13 px-8 text-base">Book Appointment</Link><Link href="/services" className="btn min-h-13 border border-paper/60 bg-ink/50 px-8 text-base text-paper hover:bg-paper hover:text-ink">Services &amp; prices</Link></div></div>
      </div>
    </section>
  );
}
