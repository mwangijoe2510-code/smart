import Link from "next/link";
import { Plus } from "lucide-react";
const faqs = [
  ["Do I need an account to book?", "No. Enter your name and phone number; email and notes are optional."],
  ["Can I book more than one service?", "Yes. Select as many as you need. The estimated time and total are added up for you."],
  ["Why do some prices say \"From\"?", "Hair dye and hair colour depend on the work involved. The price shown is the starting price."],
  ["Can I choose my barber?", "Yes, or select Any Available Barber and one who can do all your services is assigned."],
  ["Will the shop receive my booking?", "Not yet. This is a preview: bookings stay in your own browser and do not reserve a real appointment."],
  ["Where is the shop?", "E.T Centre, Ronald Ngala Street, Eldoret City, Kenya."],
];
export function Faq() {
  return (<div className="divide-y divide-line border-y border-line">{faqs.map(([q, a]) => (
    <details key={q} name="faq" className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold hover:text-gold [&::-webkit-details-marker]:hidden">{q}<Plus className="size-5 shrink-0 text-gold transition-transform group-open:rotate-45" /></summary><p className="pb-4 text-sm leading-relaxed text-fog">{a}</p></details>))}</div>);
}
export function CtaBand() {
  return (
    <section className="relative border-y border-gold/50 bg-[url('/images/shop-chairs.jpg')] bg-cover bg-center">
      <div className="absolute inset-0 bg-ink/75" />
      <div className="wrap relative py-20 text-center"><h2 className="text-4xl sm:text-6xl">Your chair is <span className="text-gold">waiting</span></h2><p className="mx-auto mt-4 max-w-md text-fog">Pick your services, barber and time in a few taps.</p><Link href="/booking" className="btn btn-primary mt-7 min-h-13 px-10 text-base">Book Appointment</Link></div>
    </section>
  );
}
