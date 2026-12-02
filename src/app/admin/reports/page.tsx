"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { bookingRepo } from "@/services/booking-service";
import * as R from "@/services/report-service";
import { nairobiToday } from "@/lib/time";
import { cx, ksh } from "@/lib/utils";
import { Bars, Table, Title } from "@/components/dashboard/shared";
import { Loading } from "@/components/ui/misc";

const TABS = ["Daily", "Weekly", "Monthly", "Services", "Barbers", "Statuses"] as const;
const notes: Record<(typeof TABS)[number], string> = { Daily: "Last 14 days, by appointment date.", Weekly: "Last 8 weeks, Monday to Sunday.", Monthly: "Last 6 months.", Services: "Popularity across all time, excluding cancellations.", Barbers: "Barber performance across all time.", Statuses: "All appointments by status." };

export default function Page() {
  const { data, loading } = useRepo(bookingRepo);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Daily");
  const [view, setView] = useState<"chart" | "table">("chart");
  if (loading) return <Loading />;
  const today = nairobiToday();
  const isTime = tab === "Daily" || tab === "Weekly" || tab === "Monthly";
  const rows = tab === "Daily" ? R.daily(data, today) : tab === "Weekly" ? R.weekly(data, today) : tab === "Monthly" ? R.monthly(data, today) : tab === "Services" ? R.popularServices(data) : tab === "Barbers" ? R.barberPerformance(data) : R.statusBreakdown(data);
  const valueHead = tab === "Statuses" ? "Booking value" : "Revenue (completed)";
  const head = tab === "Barbers" ? ["Barber", "Appointments", "Completed", "Cancelled", valueHead] : [isTime ? "Period" : tab === "Services" ? "Service" : "Status", tab === "Services" ? "Times booked" : "Appointments", valueHead];
  const table = tab === "Barbers" ? R.barberPerformance(data).map((r) => [r.label, r.appointments, r.completed, r.cancelled, ksh(r.revenue)]) : rows.map((r) => [r.label, r.appointments, ksh(r.revenue)]);
  function csv() {
    // Quote every cell and neutralise spreadsheet formulas.
    const cell = (c: string | number) => `"${String(c).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(new Blob([[head, ...table].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `smartb-${tab.toLowerCase()}-report.csv`; a.click(); URL.revokeObjectURL(url);
  }
  return (<>
    <Title title="Reports" text="Demo data. Time reports exclude cancelled bookings from appointment counts."><button className="btn btn-ghost" onClick={csv}><Download className="size-4" />Export CSV</button></Title>
    <div className="flex flex-wrap gap-2">{TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={cx("btn btn-sm", tab === t ? "bg-gold text-ink" : "btn-ghost")}>{t}</button>)}</div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-fog">{notes[tab]}</p><div className="flex gap-1">{(["chart", "table"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={cx("btn btn-sm capitalize", view === v ? "btn-gold" : "btn-ghost")}>{v}</button>)}</div></div>
    {view === "table" ? <div className="panel mt-4 p-4"><Table head={head} rows={table} /></div> : !rows.some((r) => r.appointments) ? <p className="panel mt-4 p-8 text-center text-fog">No appointments in this period.</p> : (
      <div className="mt-4 grid gap-4 xl:grid-cols-2"><section className="panel p-4"><h2 className="mb-4 text-xl">{tab === "Services" ? "Times booked" : "Appointments"}</h2><Bars label="Appointments chart" rows={rows.map((r) => ({ label: r.label, value: r.appointments }))} /></section><section className="panel p-4"><h2 className="mb-4 text-xl">{valueHead}</h2><Bars label="Revenue chart" format={ksh} rows={rows.map((r) => ({ label: r.label, value: r.revenue }))} /></section></div>
    )}
  </>);
}
