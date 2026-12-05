"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ManageBooking } from "@/components/booking/manage";
import { Loading } from "@/components/ui/misc";

function Inner() {
  const q = useSearchParams();
  return <ManageBooking reference={(q.get("ref") ?? "").toUpperCase()} token={q.get("t") ?? ""} />;
}
export default function Page() {
  return (<section className="py-12 sm:py-16"><div className="wrap"><p className="eyebrow">Your booking</p><h1 className="mb-8 mt-2 text-4xl">Change or cancel</h1><Suspense fallback={<Loading />}><Inner /></Suspense></div></section>);
}
