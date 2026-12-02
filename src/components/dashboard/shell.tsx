"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, ExternalLink, Image as ImageIcon, LayoutDashboard, Mail, Menu, Scissors, Settings, ShieldAlert, Star, UserRound, Users, X } from "lucide-react";
import { cx } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";
import { DEVELOPER } from "@/components/layout/developer-credit";

const items = [["/admin", "Overview", LayoutDashboard], ["/admin/appointments", "Appointments", CalendarDays], ["/admin/services", "Services", Scissors], ["/admin/barbers", "Barbers", UserRound], ["/admin/customers", "Customers", Users], ["/admin/gallery", "Gallery", ImageIcon], ["/admin/reviews", "Reviews", Star], ["/admin/reports", "Reports", BarChart3], ["/admin/messages", "Messages", Mail], ["/admin/settings", "Settings", Settings]] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-coal lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 p-4"><Link href="/admin"><Logo /></Link><button className="btn btn-ghost px-3 lg:hidden" aria-label={open ? "Close admin menu" : "Open admin menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button></div>
        <nav aria-label="Admin" className={cx("px-3 pb-4 lg:block", open ? "block" : "hidden")}>
          {items.map(([h, l, Icon]) => <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={path === h ? "page" : undefined} className={cx("flex items-center gap-3 rounded-[3px] border-l-2 px-3 py-2.5 text-sm font-semibold", path === h ? "border-gold bg-smoke text-gold" : "border-transparent text-fog hover:text-gold-light")}><Icon className="size-4" />{l}</Link>)}
          <Link href="/" className="mt-4 flex items-center gap-3 border-t border-line px-3 pt-4 text-sm text-fog hover:text-gold-light"><ExternalLink className="size-4" />View website</Link>
          <a href={DEVELOPER.url} target="_blank" rel="noopener" className="mt-3 flex items-center gap-2 px-3 text-[11px] uppercase tracking-widest text-fog hover:text-gold">Built by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={DEVELOPER.logo} alt={DEVELOPER.name} className="h-6 w-auto" /></a>
        </nav>
      </aside>
      <div className="min-w-0">
        <p className="flex gap-2 border-b border-gold/50 bg-gold/10 px-4 py-2.5 text-xs sm:px-8"><ShieldAlert className="size-4 shrink-0 text-gold" /><span><strong>Prototype with demo data.</strong> There is no login and this area is not secure. Changes are stored only in this browser. Do not enter real customer information.</span></p>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
