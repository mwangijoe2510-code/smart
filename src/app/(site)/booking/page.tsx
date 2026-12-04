import type { Metadata } from "next";
import { Suspense } from "react";
import { Wizard } from "@/components/booking/wizard";
import { Photo } from "@/components/ui/photo";
import { IMAGES } from "@/data/images";
import { Loading } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Book Appointment" };
export default function Page() {
  return (<section className="pb-10 sm:pb-14"><div className="relative mb-8 overflow-hidden border-b border-brand"><Photo src={IMAGES.chairs} alt="" className="absolute inset-0 opacity-40" /><div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" /><div className="wrap relative py-10 sm:py-14"><p className="eyebrow">Booking</p><h1 className="mt-2 text-4xl sm:text-5xl">Book your appointment</h1><p className="mt-2 max-w-md text-sm text-fog">Pick your services, barber and time. The shop is emailed straight away.</p></div></div><div className="wrap"><Suspense fallback={<Loading />}><Wizard /></Suspense></div></section>);
}
