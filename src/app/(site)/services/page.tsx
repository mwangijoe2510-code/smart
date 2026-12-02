import { CtaBand } from "@/components/home/faq";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { ServiceList } from "@/components/services/service-list";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Services & Prices" };
export default function Page() {
  return (<><PageHero eyebrow="Services" title="Services & prices" text="Add one or several services, then book them in a single visit." image={IMAGES.tools} /><section className="section"><div className="wrap"><ServiceList /><p className="mt-5 text-xs text-fog">Durations are estimates. &quot;From&quot; prices are starting prices; the final amount is agreed at the shop.</p></div></section><CtaBand /></>);
}
