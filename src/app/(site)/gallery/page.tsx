import { CtaBand } from "@/components/home/faq";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { IMAGES } from "@/data/images";
export const metadata: Metadata = { title: "Gallery" };
export default function Page() {
  return (<><PageHero eyebrow="Gallery" title="Style, up close" text="Browse by category. These are replaceable demo images, not the shop's own work." image={IMAGES.sign} /><section className="section"><div className="wrap"><GalleryGrid /></div></section><CtaBand /></>);
}
