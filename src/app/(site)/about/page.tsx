import { Story } from "@/components/home/story";
import { CtaBand } from "@/components/home/faq";
import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "About" };

const philosophy = [["Listen first", "A good cut starts with a clear conversation about what you want and how you like to wear it."], ["Take care with detail", "Clean lines, even blends and a tidy finish matter."], ["Respect every client", "Adults and children alike deserve patience and a comfortable seat."]];
const reasons = ["Haircuts, beards, dye, colour and children's cuts in one place", "Starting prices shown up front in KSh", "Choose your barber or take the first available", "Central Eldoret address at E.T Centre, Ronald Ngala Street"];

export default function About() {
  return (<>
    <PageHero eyebrow="About us" title="Grooming done with care" text="A professional barbershop in the heart of Eldoret City." image={IMAGES.chairs} />
    <Story tone="dark" />
    <section className="section border-y border-line"><div className="wrap"><p className="eyebrow">Inside the shop</p><h2 className="h2">Where the work happens</h2><ul className="mt-8 grid gap-3 sm:grid-cols-3">{[[IMAGES.interior, "Mirrors and lighting"], [IMAGES.tools, "The barber station"], [IMAGES.chairs, "Leather chairs"]].map(([src, cap]) => <li key={cap} className="group overflow-hidden border border-line"><Photo src={src} alt={cap} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-105" /><p className="border-t border-brand bg-coal px-4 py-3 text-sm font-bold">{cap}</p></li>)}</ul></div></section>
    <section className="section bg-paper text-ink"><div className="wrap grid gap-10 md:grid-cols-2">{[["Mission", "To give every client precise, professional grooming in a welcoming space, at prices that are clear from the start."], ["Vision", "To be a barbershop Eldoret trusts for consistent quality and style."]].map(([t, d]) => <div key={t} className="border-t-2 border-brand-ink pt-6"><h2 className="text-3xl">Our {t.toLowerCase()}</h2><p className="mt-4 text-lg leading-relaxed text-ink/75">{d}</p></div>)}</div></section>
    <section className="section"><div className="wrap"><p className="eyebrow">Our approach</p><h2 className="h2">Grooming philosophy</h2><div className="mt-10 grid gap-8 md:grid-cols-3">{philosophy.map(([t, d]) => <div key={t} className="border-l border-brand pl-5"><h3 className="text-2xl">{t}</h3><p className="mt-3 text-sm leading-relaxed text-fog">{d}</p></div>)}</div></div></section>
    <section className="section border-t border-line"><div className="wrap grid items-center gap-10 md:grid-cols-2"><Photo src={IMAGES.razor} alt="Barber working with a straight razor" className="aspect-[5/4]" /><div><h2 className="h2">Why customers choose us</h2><ul className="mt-6 space-y-4">{reasons.map((r) => <li key={r} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-brand-light" />{r}</li>)}</ul><Link href="/booking" className="btn btn-primary mt-8">Book Appointment</Link></div></div></section>
<CtaBand />  </>);
}
