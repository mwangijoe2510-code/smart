import { formatDate, formatTime } from "@/lib/time";
import { durationLabel, ksh, priceLabel } from "@/lib/utils";
import type { BookingLine, CustomerDetails } from "@/types/booking";

export function Summary({ lines, barber, date, time, customer }: { lines: BookingLine[]; barber: string; date: string; time: string; customer: CustomerDetails }) {
  const rows = [["Barber", barber], ["Date", formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })], ["Time", `${formatTime(time)} EAT`], ["Duration", `About ${durationLabel(lines.reduce((n, l) => n + l.durationMinutes, 0))}`], ["Name", customer.name], ["Phone", customer.phone], ...(customer.email ? [["Email", customer.email]] : []), ...(customer.notes ? [["Notes", customer.notes]] : [])];
  return (
    <div>
      <ul className="space-y-2">{lines.map((l) => <li key={l.serviceId} className="flex items-end gap-2 text-sm"><span>{l.name}</span><span className="leader" /><span className="text-brand-light">{priceLabel(l.price, l.startingPrice)}</span></li>)}</ul>
      <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[90px_1fr] gap-3"><dt className="text-fog">{k}</dt><dd className="min-w-0 whitespace-pre-line break-words">{v}</dd></div>)}</dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-brand/60 pt-4"><span className="font-bold">Estimated total</span><span className="display text-2xl text-brand-light">{lines.some((l) => l.startingPrice) && "From "}{ksh(lines.reduce((n, l) => n + l.price, 0))}</span></div>
    </div>
  );
}
