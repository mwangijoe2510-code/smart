"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { bookingRepo } from "@/services/booking-service";
import * as R from "@/services/report-service";
import { nairobiToday, WEEKDAYS } from "@/lib/time";
import { cx, ksh } from "@/lib/utils";
import { Bars, Stat, Table, Title } from "@/components/dashboard/shared";
import { Donut, Heatmap, LineChart, StackedColumns } from "@/components/dashboard/charts";
import { Loading } from "@/components/ui/misc";

const TABS = ["Revenue trend", "Services mix", "Barbers", "Busy times", "Customers & status"] as const;
type Tab = (typeof TABS)[number];
const NOTES: Record<Tab, string> = {
  "Revenue trend": "Line charts of money earned (completed visits) and appointments booked, cancelled ones left out.",
  "Services mix": "Pie of what customers book most, all time, cancellations excluded.",
  Barbers: "Who is booked and who earns the most, all time.",
  "Busy times": "Heat map of when appointments start, by weekday and hour. Darker red is busier.",
  "Customers & status": "New vs returning customers over six months, and where every booking ended up.",
};
const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="panel p-4 sm:p-5"><h2 className="mb-4 text-xl">{title}</h2>{children}</section>;

export default function Page() {
  const { data, loading } = useRepo(bookingRepo);
  const [tab, setTab] = useState<Tab>("Revenue trend");
  const [span, setSpan] = useState<"Daily" | "Weekly" | "Monthly">("Daily");
  const [view, setView] = useState<"chart" | "table">("chart");
  if (loading) return <Loading />;
  const today = nairobiToday(), k = R.kpis(data);
  const series = span === "Daily" ? R.daily(data, today) : span === "Weekly" ? R.weekly(data, today) : R.monthly(data, today);
  const mix = R.serviceMix(data), barbers = R.barberPerformance(data), busy = R.busyTimes(data), nvr = R.newVsReturning(data, today), status = R.statusBreakdown(data);
  const dayTotals = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ label: WEEKDAYS[d], value: busy.grid[d].reduce((n, x) => n + x, 0) }));

  const tables: Record<Tab, { head: string[]; rows: (string | number)[][] }> = {
    "Revenue trend": { head: ["Period", "Appointments", "Revenue (completed)"], rows: series.map((r) => [r.label, r.appointments, ksh(r.revenue)]) },
    "Services mix": { head: ["Service", "Times booked", "Revenue (completed)"], rows: mix.map((r) => [r.label, r.appointments, ksh(r.revenue)]) },
    Barbers: { head: ["Barber", "Appointments", "Completed", "Cancelled", "Revenue (completed)"], rows: barbers.map((r) => [r.label, r.appointments, r.completed, r.cancelled, ksh(r.revenue)]) },
    "Busy times": { head: ["Day", ...busy.hours.map((h) => `${h}:00`)], rows: [1, 2, 3, 4, 5, 6, 0].map((d) => [WEEKDAYS[d], ...busy.grid[d]]) },
    "Customers & status": { head: ["Month / status", "New or count", "Returning or value"], rows: [...nvr.map((r) => [r.label, r.fresh, r.returning]), ...status.map((r) => [r.label, r.appointments, ksh(r.revenue)])] },
  };
  function csv() {
    const t = tables[tab], cell = (c: string | number) => `"${String(c).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(new Blob([[t.head, ...t.rows].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `smartb-${tab.toLowerCase().replace(/[^a-z]+/g, "-")}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  const empty = !data.length;
  return (<>
    <Title title="Reports" text="Five views of how the shop is doing."><button className="btn btn-ghost" onClick={csv}><Download className="size-4" />Export CSV</button></Title>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <Stat label="Revenue" value={ksh(k.revenue)} note="completed visits" /><Stat label="Appointments" value={k.appointments} /><Stat label="Average visit" value={ksh(k.avgTicket)} /><Stat label="Completed" value={`${k.completion}%`} note={`${k.cancelRate}% cancelled`} /><Stat label="Customers" value={k.customers} />
    </div>
    <div className="mt-6 flex flex-wrap gap-2">{TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={cx("btn btn-sm", tab === t ? "bg-brand text-paper" : "btn-ghost")}>{t}</button>)}</div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-fog">{NOTES[tab]}</p><div className="flex gap-1">{(["chart", "table"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={cx("btn btn-sm capitalize", view === v ? "btn-brand" : "btn-ghost")}>{v}</button>)}</div></div>
    {empty ? <p className="panel mt-4 p-8 text-center text-fog">No bookings yet. Load demo data on the Dashboard to preview the reports.</p>
    : view === "table" ? <div className="panel mt-4 p-4"><Table head={tables[tab].head} rows={tables[tab].rows} /></div>
    : <div className="mt-4 grid gap-4 xl:grid-cols-2">
      {tab === "Revenue trend" && <>
        <div className="flex gap-1 xl:col-span-2">{(["Daily", "Weekly", "Monthly"] as const).map((s) => <button key={s} aria-pressed={span === s} onClick={() => setSpan(s)} className={cx("btn btn-sm", span === s ? "btn-brand" : "btn-ghost")}>{s}</button>)}</div>
        <Panel title="Revenue"><LineChart label="Revenue over time" format={ksh} points={series.map((r) => ({ label: r.label, value: r.revenue }))} /></Panel>
        <Panel title="Appointments"><LineChart label="Appointments over time" points={series.map((r) => ({ label: r.label, value: r.appointments }))} /></Panel></>}
      {tab === "Services mix" && <>
        <Panel title="Share of bookings"><Donut label="Bookings by service" slices={mix.map((r) => ({ label: r.label, value: r.appointments }))} centre={{ big: String(mix.reduce((n, r) => n + r.appointments, 0)), small: "bookings" }} /></Panel>
        <Panel title="Share of revenue"><Donut label="Revenue by service" format={ksh} slices={mix.filter((r) => r.revenue > 0).map((r) => ({ label: r.label, value: r.revenue }))} centre={{ big: ksh(mix.reduce((n, r) => n + r.revenue, 0)).replace("KSh ", ""), small: "KSh earned" }} /></Panel></>}
      {tab === "Barbers" && <>
        <Panel title="Revenue by barber"><Donut label="Revenue by barber" format={ksh} slices={barbers.filter((r) => r.revenue > 0).map((r) => ({ label: r.label, value: r.revenue }))} /></Panel>
        <Panel title="Appointments by barber"><Bars label="Appointments by barber" rows={barbers.map((r) => ({ label: r.label, value: r.appointments }))} /><p className="mt-4 text-xs text-fog">{barbers.map((r) => `${r.label}: ${r.completed} completed, ${r.cancelled} cancelled`).join(" · ")}</p></Panel></>}
      {tab === "Busy times" && <>
        <div className="xl:col-span-2"><Panel title="Busiest days and hours"><Heatmap hours={busy.hours} grid={busy.grid} days={WEEKDAYS} /></Panel></div>
        <Panel title="Appointments by weekday"><Bars label="Appointments by weekday" rows={dayTotals} /></Panel></>}
      {tab === "Customers & status" && <>
        <Panel title="New vs returning customers"><StackedColumns label="New and returning customers by month" rows={nvr.map((r) => ({ label: r.label, a: r.fresh, b: r.returning }))} /></Panel>
        <Panel title="Where bookings ended up"><Donut label="Bookings by status" slices={status.filter((r) => r.appointments > 0).map((r) => ({ label: r.label, value: r.appointments }))} centre={{ big: String(data.length), small: "bookings" }} /></Panel></>}
    </div>}
  </>);
}
