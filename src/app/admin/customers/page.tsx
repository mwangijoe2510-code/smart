"use client";
import { useState } from "react";
import { useRepo } from "@/hooks/use-repo";
import { bookingRepo } from "@/services/booking-service";
import { deriveCustomers } from "@/services/customer-service";
import { formatDate } from "@/lib/time";
import { ksh } from "@/lib/utils";
import { normalisePhone } from "@/lib/validation";
import { BookingRows, Title } from "@/components/dashboard/shared";
import { Empty, Field, Loading, Modal } from "@/components/ui/misc";

export default function Page() {
  const { data, loading } = useRepo(bookingRepo);
  const [q, setQ] = useState(""); const [filter, setFilter] = useState("all"); const [sort, setSort] = useState("name"); const [key, setKey] = useState("");
  if (loading) return <Loading />;
  const all = deriveCustomers(data);
  const t = q.trim().toLowerCase();
  const list = all.filter((c) => (!t || `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(t) || (/^[\d\s+]+$/.test(t) && c.key.includes(normalisePhone(t))))
    && (filter === "all" || (filter === "returning" ? c.totalVisits > 1 : filter === "email" ? !!c.email : c.totalVisits === 0)))
    .sort((a, b) => sort === "visits" ? b.totalVisits - a.totalVisits : sort === "recent" ? b.lastDate.localeCompare(a.lastDate) : a.name.localeCompare(b.name));
  const current = all.find((c) => c.key === key);
  return (<>
    <Title title="Customers" text="Grouped by phone number from bookings. A visit is a completed appointment." />
    <div className="panel grid gap-3 p-4 sm:grid-cols-3"><Field label="Search"><input type="search" className="field" placeholder="Name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} /></Field><Field label="Filter"><select className="field" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All customers</option><option value="returning">Returning (2+ visits)</option><option value="none">No completed visits</option><option value="email">Has email</option></select></Field><Field label="Sort by"><select className="field" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Name</option><option value="visits">Most visits</option><option value="recent">Latest appointment date</option></select></Field></div>
    <div className="mt-4 space-y-2">{!list.length ? <Empty title="No customers match" /> : list.map((c) => (
      <article key={c.key} className="panel grid gap-2 p-4 text-sm sm:grid-cols-[1.4fr_1fr_auto] sm:items-center"><div className="min-w-0"><p className="font-bold">{c.name}</p><p className="break-words text-xs text-fog">{c.phone} · {c.email || "No email"}</p></div><p className="text-xs text-fog">{c.totalVisits} visit{c.totalVisits !== 1 && "s"} · {c.history.length} appointment{c.history.length !== 1 && "s"}<br />Latest date: {formatDate(c.lastDate)}</p><button className="btn btn-ghost btn-sm" onClick={() => setKey(c.key)}>History</button></article>))}</div>
    {current && <Modal title={current.name} onClose={() => setKey("")}><p className="text-sm text-fog">{current.phone}{current.email && ` · ${current.email}`}</p><p className="mt-1 text-sm">Total visits: <strong>{current.totalVisits}</strong> · Completed value: <strong className="text-brand-light">{ksh(current.totalSpent)}</strong></p><div className="mt-3"><BookingRows list={current.history} /></div></Modal>}
  </>);
}
