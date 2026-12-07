import { CtaBand } from "@/components/home/faq";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { BarberList } from "@/components/barbers/barber-list";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Our Barbers" };
export default function Page() {
  return (<><PageHero eyebrow="The team" title="Choose your barber" text="Names are real; profile text marked as a sample is a placeholder until the shop adds each barber's own details." image={IMAGES.chairs} /><section className="section"><div className="wrap"><BarberList /></div></section><CtaBand /></>);
}
