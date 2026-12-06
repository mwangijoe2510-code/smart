import Link from "next/link";
import { Description } from "./intro";

/** The shop scene with the bold SMART B sign. The sign is part of the picture, so it never drifts at any size. */
export function Hero() {
  return (
    <section aria-label="Welcome" className="relative bg-ink xl:[--h:clamp(560px,calc(100svh-82px),52vw)] xl:[--w:min(72vw,calc(var(--h)*1.49))]">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/11] xl:aspect-auto xl:h-(--h)">
        <div className="absolute left-0 top-0 aspect-[4/3] w-full xl:w-(--w)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-shop.jpg" alt="Barbershop with three black barber chairs, a leather wall and a bold red SMART B sign" width={2000} height={1500} fetchPriority="high" className="absolute inset-0 size-full" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden bg-[linear-gradient(90deg,transparent,var(--color-ink)_calc(var(--w)*0.34),var(--color-ink))] xl:left-[calc(var(--w)*0.64)] xl:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink to-transparent xl:hidden" />
      </div>
      <div className="wrap relative pb-12 pt-2 xl:absolute xl:right-0 xl:top-1/2 xl:mx-0 xl:w-[min(42%,560px)] xl:-translate-y-1/2 xl:p-0 xl:pr-8">
        <div className="rise"><p className="eyebrow">Hair clinic for smart people · Eldoret</p>
        <h1 className="mt-3 text-[2.35rem] min-[360px]:text-[2.9rem] sm:text-7xl xl:text-[3.2rem] min-[1440px]:text-7xl">Look sharp.<br /><span className="text-brand">Feel confident.</span></h1>
        <p className="mt-4 max-w-xl leading-relaxed text-paper/85"><Description /></p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Link href="/booking" className="btn btn-primary min-h-13 px-8 text-base">Book Appointment</Link><Link href="/services" className="btn min-h-13 border border-paper/60 bg-ink/50 px-8 text-base text-paper hover:bg-paper hover:text-ink">Services &amp; prices</Link></div></div>
      </div>
    </section>
  );
}
