"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BarChart3, CalendarDays, ExternalLink, Image as ImageIcon, LayoutDashboard, Mail, Menu, Scissors, Settings, LogOut, ShieldAlert, Star, UserRound, Users, X } from "lucide-react";
import { api, UNAUTH_EVENT } from "@/lib/api";
import { cx } from "@/lib/utils";
import { Loading } from "@/components/ui/misc";
import { Logo } from "@/components/layout/logo";
import { DEVELOPER } from "@/components/layout/developer-credit";

const items = [["/admin", "Overview", LayoutDashboard], ["/admin/appointments", "Appointments", CalendarDays], ["/admin/services", "Services", Scissors], ["/admin/barbers", "Barbers", UserRound], ["/admin/customers", "Customers", Users], ["/admin/gallery", "Gallery", ImageIcon], ["/admin/reviews", "Reviews", Star], ["/admin/reports", "Reports", BarChart3], ["/admin/messages", "Messages", Mail], ["/admin/settings", "Settings", Settings]] as const;

type Session = { configured: boolean; authenticated: boolean };
type MailStatus = { ready: boolean; recipients: string[] };

function Login({ configured, onDone }: { configured: boolean; onDone: () => void }) {
  const [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api("/api/admin/login", { method: "POST", body: { password: pw } }); onDone(); }
    catch (x) { setErr(x instanceof Error ? x.message : "Could not log in."); setBusy(false); }
  }
  return (
    <main className="leather grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} noValidate className="panel w-full max-w-sm p-6">
        <Logo /><h1 className="mt-5 text-3xl">Staff login</h1>
        {configured ? <>
          <label className="label mt-4" htmlFor="pw">Password</label>
          <input id="pw" type="password" autoComplete="current-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
          {err && <p role="alert" className="mt-2 text-sm text-red-300">{err}</p>}
          <button className="btn btn-primary mt-4 w-full" disabled={busy || !pw}>{busy ? "Checking…" : "Log in"}</button>
        </> : <p role="alert" className="mt-3 text-sm text-fog">The admin password has not been set on the server yet. Set the <code>ADMIN_PASSWORD</code> setting and restart, then come back here.</p>}
        <Link href="/" className="mt-4 block text-center text-xs text-fog hover:text-brand-light">Back to website</Link>
      </form>
    </main>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const check = useCallback(() => api<Session>("/api/admin/session").then(setSession).catch(() => setSession({ configured: true, authenticated: false })), []);
  useEffect(() => { check(); const off = () => setSession((s) => (s ? { ...s, authenticated: false } : s)); window.addEventListener(UNAUTH_EVENT, off); return () => window.removeEventListener(UNAUTH_EVENT, off); }, [check]);
  if (!session) return <Loading />;
  if (!session.authenticated) return <Login configured={session.configured} onDone={check} />;
  return <Frame onLogout={async () => { await api("/api/admin/logout", { method: "POST" }).catch(() => {}); check(); }}>{children}</Frame>;
}

function Frame({ children, onLogout }: { children: React.ReactNode; onLogout: () => void }) {
  const [mail, setMail] = useState<MailStatus | null>(null);
  useEffect(() => { api<MailStatus>("/api/admin/email-status").then(setMail).catch(() => {}); }, []);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-coal lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 p-4"><Link href="/admin"><Logo /></Link><button className="btn btn-ghost px-3 lg:hidden" aria-label={open ? "Close admin menu" : "Open admin menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button></div>
        <nav aria-label="Admin" className={cx("px-3 pb-4 lg:block", open ? "block" : "hidden")}>
          {items.map(([h, l, Icon]) => <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={path === h ? "page" : undefined} className={cx("flex items-center gap-3 rounded-[3px] border-l-2 px-3 py-2.5 text-sm font-semibold", path === h ? "border-brand bg-smoke text-brand-light" : "border-transparent text-fog hover:text-brand-light")}><Icon className="size-4" />{l}</Link>)}
          <button onClick={onLogout} className="mt-4 flex w-full items-center gap-3 border-t border-line px-3 pt-4 text-left text-sm text-fog hover:text-brand-light"><LogOut className="size-4" />Log out</button>
          <Link href="/" className="mt-2 flex items-center gap-3 border-t border-line px-3 pt-4 text-sm text-fog hover:text-brand-light"><ExternalLink className="size-4" />View website</Link>
          <a href={DEVELOPER.url} target="_blank" rel="noopener" className="mt-3 flex items-center gap-2 px-3 text-[11px] uppercase tracking-widest text-fog hover:text-brand-light">Built by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={DEVELOPER.logo} alt={DEVELOPER.name} className="h-6 w-auto" /></a>
        </nav>
      </aside>
      <div className="min-w-0">
        {mail && !mail.ready && <p role="status" className="flex gap-2 border-b border-brand/50 bg-brand/10 px-4 py-2.5 text-xs sm:px-8"><ShieldAlert className="size-4 shrink-0 text-brand-light" /><span><strong>Email alerts are not set up.</strong> Bookings and messages are saved here, but nothing is emailed to the shop yet. See Settings → Email alerts.</span></p>}
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
