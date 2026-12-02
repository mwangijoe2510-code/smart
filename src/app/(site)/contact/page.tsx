import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { ContactForm } from "@/components/home/contact-form";
import { MapPanel, VisitDetails } from "@/components/home/location";
import { Socials } from "@/components/layout/socials";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Contact" };
export default function Page() {
  return (<><PageHero eyebrow="Contact" title="Come and see us" text="E.T Centre, Ronald Ngala Street, Eldoret City, Kenya." image={IMAGES.interiorDim} />
    <section className="section"><div className="wrap grid gap-10 lg:grid-cols-2"><div><VisitDetails /><h2 className="mb-3 mt-8 text-2xl">Follow us</h2><Socials /></div><ContactForm /></div><div className="wrap mt-12"><h2 className="mb-4 text-2xl">Map</h2><MapPanel /><p className="mt-2 text-xs text-fog">The map searches by street address. Confirm the pin position with the shop.</p></div></section></>);
}
