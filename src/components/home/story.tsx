"use client";
import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, Scissors } from "lucide-react";
import { useRepo, useSettings } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { ksh, cx } from "@/lib/utils";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";

/** "Our story" from Admin → Settings, with facts drawn from the live service list. */
export function Story({ tone = "light", home }: { tone?: "light" | "dark"; home?: boolean }) {
  const { settings } = useSettings();
  const { data } = useRepo(serviceRepo);
  const services = data.filter((s) => s.published);
  const paras = settings.story.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const cheapest = services.length ? Math.min(...services.map((s) => s.price)) : 0;
  const light = tone === "light";
  const facts = [
    [Scissors, services.length ? `${services.length} services` : "Cuts, beards & colour", cheapest ? `from ${ksh(cheapest)}` : "clear prices"],
    [CalendarCheck, "Book online", "no account needed"],
    [MapPin, "Eldoret City", "Ronald Ngala Street"],
  ] as const;
  return (
    <section className={cx("section", light ? "bg-paper text-ink" : "leather")}>
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className={cx("text-xs font-bold uppercase tracking-[0.2em]", light ? "text-brand-ink" : "text-paper")}>Our story</p>
          <h2 className="h2">A better standard of barbering</h2>
          <div className={cx("mt-6 space-y-4 leading-relaxed", light ? "text-ink/75" : "text-fog")}>
            {paras.map((p, i) => <p key={i} className={i === 0 ? cx("border-l-4 border-brand pl-4 text-lg font-semibold", light ? "text-ink" : "text-paper") : ""}>{p}</p>)}
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {facts.map(([Icon, a, b]) => <li key={a} className={cx("flex items-center gap-3 border p-3", light ? "border-ink/15 bg-white" : "border-line bg-coal")}><Icon className="size-6 shrink-0 text-brand" /><span className="text-sm leading-tight"><strong className="block">{a}</strong><span className={light ? "text-ink/60" : "text-fog"}>{b}</span></span></li>)}
          </ul>
          {home && <div className="mt-8 flex flex-wrap gap-3"><Link href="/booking" className="btn btn-primary">Book Appointment<ArrowRight className="size-4" /></Link><Link href="/about" className={cx("btn", light ? "bg-ink text-paper hover:bg-smoke" : "btn-ghost")}>More about us</Link></div>}
        </div>
        <div className="relative pb-4 pr-4">
          <div className="absolute inset-0 left-4 top-4 border-2 border-brand" />
          <Photo src={IMAGES.storyChair} alt="A red leather chair at SMART B HAIR CLINIC" className="relative aspect-[4/5]" />
        </div>
      </div>
    </section>
  );
}
