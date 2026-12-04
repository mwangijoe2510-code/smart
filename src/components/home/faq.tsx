import { Plus } from "lucide-react";
const faqs = [
  ["Do I need an account to book?", "No. Enter your name and phone number; email and notes are optional."],
  ["Can I book more than one service?", "Yes. Select as many as you need. The estimated time and total are added up for you."],
  ["Why do some prices say \"From\"?", "Hair dye and hair colour depend on the work involved. The price shown is the starting price."],
  ["Can I choose my barber?", "Yes, or select Any Available Barber and one who can do all your services is assigned."],
  ["What happens after I book?", "Your request goes straight to the shop and the time is held for you. The shop confirms by phone or email."],
  ["Where is the shop?", "E.T Centre, 2nd Floor, Room S09, Ronald Ngala Street, Eldoret City, Kenya."],
];
export function Faq() {
  return (<div className="divide-y divide-line border-y border-line">{faqs.map(([q, a]) => (
    <details key={q} name="faq" className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold hover:text-brand-light [&::-webkit-details-marker]:hidden">{q}<Plus className="size-5 shrink-0 text-brand-light transition-transform group-open:rotate-45" /></summary><p className="pb-4 text-sm leading-relaxed text-fog">{a}</p></details>))}</div>);
}
export { CtaBand } from "./cta-band";
