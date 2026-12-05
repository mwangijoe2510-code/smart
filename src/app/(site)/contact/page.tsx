import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { ContactForm } from "@/components/home/contact-form";
import { MapPanel, VisitDetails } from "@/components/home/location";
import { GoogleLinks } from "@/components/layout/google-links";
import { Socials } from "@/components/layout/socials";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Contact" };
export default function Page() {
  return (<><PageHero eyebrow="Contact" title="Come and see us" text="E.T Centre, 2nd Floor, Room S09, Ronald Ngala Street, Eldoret." image={IMAGES.interiorDim} />
    <section className="section"><div className="wrap grid gap-10 lg:grid-cols-2"><div><VisitDetails /><Socials heading="Follow us" /><GoogleLinks className="mt-6" /><Photo src={IMAGES.sign} alt="The SMART B sign inside the shop" className="mt-8 aspect-[16/9] border border-line" /></div><ContactForm /></div><div className="wrap mt-12"><h2 className="mb-4 text-2xl">Map</h2><MapPanel /><p className="mt-2 text-xs text-fog">The map searches by street address. Confirm the pin position with the shop.</p></div></section></>);
}
