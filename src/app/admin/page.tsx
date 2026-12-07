"use client";
import Link from "next/link";
import { useRepo } from "@/hooks/use-repo";
import { bookingRepo } from "@/services/booking-service";
import { deriveCustomers } from "@/services/customer-service";
import { nairobiNow, fromMinutes } from "@/lib/time";
import { ksh } from "@/lib/utils";
import { BookingRows, Stat, Title } from "@/components/dashboard/shared";
import { Empty, Loading } from "@/components/ui/misc";
import { api } from "@/lib/api";
import { useAction } from "@/components/ui/toast";
import { Database, Trash2 } from "lucide-react";

function DemoPanel({ count }: { count: number }) {
  const run = useAction();
  const go = async (action: "load" | "clear", msg: string) => {
    if (action === "clear" && !window.confirm("Delete all demo bookings, reviews and messages? Real ones are kept.")) return;
    const ok = await run(() => api("/api/admin/demo", { method: "POST", body: { action } }), msg);
    if (ok) setTimeout(() => location.reload(), 700);
  };
  return (<section className="panel mb-6 flex flex-col gap-4 border-brand p-4 sm:flex-row sm:items-center sm:justify-between">
    <div><h2 className="text-lg">Demo data</h2><p className="mt-1 max-w-xl text-sm text-fog">{count > 0 ? `${count} demo bookings (plus demo reviews and messages) are loaded so the site looks complete for a presentation. Delete them before going live.` : "No demo data is loaded. Load some to show the client a complete, busy site."} Real customer records are never touched.</p></div>
    <div className="flex flex-wrap gap-2"><button type="button" onClick={() => go("load", "Demo data loaded.")} className="btn btn-primary"><Database className="size-4" aria-hidden="true" />{count > 0 ? "Reload demo data" : "Load demo data"}</button>
      <button type="button" disabled={count === 0} onClick={() => go("clear", "Demo data deleted.")} className="btn border border-paper/50 disabled:opacity-40"><Trash2 className="size-4" aria-hidden="true" />Delete demo data</button></div>
  </section>);
}

export default function Overview() {
  const { data, loading } = useRepo(bookingRepo);
  if (loading) return <Loading />;
  const now = nairobiNow();
  const stamp = `${now.date} ${fromMinutes(now.minutes)}`;
  const count = (s: string) => data.filter((b) => b.status === s).length;
  const sum = (statuses: string[]) => data.filter((b) => statuses.includes(b.status)).reduce((n, b) => n + b.total, 0);
  const upcoming = data.filter((b) => (b.status === "pending" || b.status === "confirmed") && `${b.date} ${b.time}` >= stamp).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6);
  const recent = [...data].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 6);
  const panel = (title: string, list: typeof data) => <section className="panel p-4"><div className="flex justify-between"><h2 className="text-xl">{title}</h2><Link href="/admin/appointments" className="text-xs font-bold text-paper">View all</Link></div>{list.length ? <BookingRows list={list} /> : <div className="mt-3"><Empty title="Nothing yet">New demo bookings appear here.</Empty></div>}</section>;
  return (<>
    <Title title="Dashboard" text="Figures from your bookings." />
    <DemoPanel count={data.filter((b) => b.isDemoSeed).length} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <Stat label="Total appointments" value={data.length} /><Stat label="Pending" value={count("pending")} note={`${count("confirmed")} confirmed`} /><Stat label="Completed" value={count("completed")} /><Stat label="Cancelled" value={count("cancelled")} /><Stat label="Total customers" value={deriveCustomers(data).length} /><Stat label="Estimated revenue" value={ksh(sum(["completed"]))} note={`Completed only. ${ksh(sum(["pending", "confirmed"]))} still open.`} />
    </div>
    <div className="mt-6 grid gap-4 xl:grid-cols-2">{panel("Upcoming appointments", upcoming)}{panel("Recent bookings", recent)}</div>
  </>);
}
