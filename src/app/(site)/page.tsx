import Link from "next/link";
import { ArrowRight, CalendarCheck, Scissors, UserCheck, Wallet } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Hero } from "@/components/home/hero";
import { Ticker } from "@/components/home/ticker";
import { VisitBuilder } from "@/components/home/visit-builder";
import { Steps } from "@/components/home/steps";
import { CtaBand, Faq } from "@/components/home/faq";
import { Reveal } from "@/components/ui/reveal";
import { BarberList } from "@/components/barbers/barber-list";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { Reviews } from "@/components/home/reviews";
import { MapPanel, VisitDetails } from "@/components/home/location";
import { IMAGES } from "@/data/images";

const why = [
  [Scissors, "Precision first", "Every cut is shaped around your head, hair and the style you want."],
  [Wallet, "Clear pricing", "Prices in Kenyan Shillings are shown before you choose."],
  [UserCheck, "Your choice of barber", "Pick a specific barber or take whoever is available first."],
  [CalendarCheck, "No account needed", "Choose services, date and time in a few short steps."],
] as const;

const Head = ({ eyebrow, title, href, link }: { eyebrow: string; title: string; href?: string; link?: string }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">{eyebrow}</p><h2 className="h2">{title}</h2></div>{href && <Link href={href} className="inline-flex items-center gap-1 text-sm font-bold text-brand-light hover:text-brand-light">{link}<ArrowRight className="size-4" /></Link>}</div>
);

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />

      <section className="section bg-paper text-ink">
        <div className="wrap grid items-center gap-10 md:grid-cols-2">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-ink">Welcome</p><h2 className="h2">A better standard of barbering</h2>
            <p className="mt-5 leading-relaxed text-ink/75">SMART B HAIR CLINIC is a professional barbershop at E.T Centre on Ronald Ngala Street in Eldoret City. Come in for a haircut, beard work, colour, or a cut for your child.</p>
            <Link href="/about" className="btn mt-7 bg-ink text-paper hover:bg-smoke">About the shop<ArrowRight className="size-4" /></Link></div>
          <div className="relative pb-3 pr-3"><div className="absolute inset-0 left-3 top-3 border border-brand-ink/60" /><Photo src={IMAGES.chairs} alt="Black leather barber chairs at their stations" className="relative aspect-[5/4]" /></div>
        </div>
      </section>

      <section className="section"><div className="wrap"><Head eyebrow="Services" title="Build your visit" href="/services" link="All service details" /><Reveal><VisitBuilder /></Reveal></div></section>

      <section className="section border-y border-line bg-coal/50"><div className="wrap"><Head eyebrow="The team" title="Featured barbers" href="/barbers" link="Meet all barbers" /><BarberList preview /></div></section>

      <section className="section leather border-b border-line"><div className="wrap"><p className="eyebrow">Why choose us</p><h2 className="h2">Why Smart B Hair Clinic</h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{why.map(([Icon, t, d]) => <li key={t} className="border border-line bg-coal p-6 transition-transform hover:-translate-y-1.5 hover:border-brand"><Icon className="size-8 text-brand-light" strokeWidth={1.5} /><h3 className="mt-4 text-xl">{t}</h3><p className="mt-2 text-sm leading-relaxed text-fog">{d}</p></li>)}</ul>
      </div></section>

      <section className="section bg-paper text-ink"><div className="wrap"><p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-ink">How it works</p><h2 className="h2 mb-10">Book in four steps</h2><Reveal><Steps /></Reveal></div></section>

      <section className="section"><div className="wrap"><Head eyebrow="Gallery" title="From the chair" href="/gallery" link="Open gallery" /><GalleryGrid preview /><p className="mt-3 text-xs text-fog">Demo and design images. Photos of the shop&apos;s own work will replace these.</p></div></section>

      <section className="section border-t border-line"><div className="wrap"><Head eyebrow="Reviews" title="What customers say" /><Reviews /></div></section>

      <section className="section border-t border-line"><div className="wrap grid gap-10 lg:grid-cols-[.7fr_1.3fr]"><div><p className="eyebrow">Questions</p><h2 className="h2">Good to know</h2></div><Faq /></div></section>
      <CtaBand />

      <section className="section border-t border-line bg-coal/50"><div className="wrap grid gap-10 md:grid-cols-2"><div><p className="eyebrow">Find us</p><h2 className="h2 mb-6">Location &amp; contact</h2><VisitDetails /><Link href="/contact" className="btn btn-primary mt-6">Contact page</Link></div><MapPanel /></div></section>
    </>
  );
}
