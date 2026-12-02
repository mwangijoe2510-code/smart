import type { Metadata } from "next";
import { Suspense } from "react";
import { Wizard } from "@/components/booking/wizard";
import { Loading } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Book Appointment" };
export default function Page() {
  return (<section className="py-10 sm:py-14"><div className="wrap"><p className="eyebrow">Booking</p><h1 className="mb-6 mt-2 text-4xl">Book your appointment</h1><Suspense fallback={<Loading />}><Wizard /></Suspense></div></section>);
}
