import { CtaBand } from "@/components/home/faq";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { BarberList } from "@/components/barbers/barber-list";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Our Barbers" };
export default function Page() {
  return (<><PageHero eyebrow="The team" title="Choose your barber" text="Profiles marked as samples are placeholders until the shop's real barber details are added." image={IMAGES.chairs} /><section className="section"><div className="wrap"><BarberList /></div></section><CtaBand /></>);
}
