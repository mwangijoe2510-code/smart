"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cx } from "@/lib/utils";
import { Logo } from "./logo";

export const NAV = [["/", "Home"], ["/about", "About"], ["/services", "Services"], ["/barbers", "Barbers"], ["/gallery", "Gallery"], ["/contact", "Contact"]] as const;

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => { const max = document.documentElement.scrollHeight - window.innerHeight; setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [open]);
  const link = (href: string, label: string, cls: string) => (<Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className={cx(cls, path === href ? "text-brand-light" : "text-paper hover:text-brand-light")}>{label}</Link>);
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink">
      <div className="wrap flex h-[72px] items-center justify-between gap-3">
        <Link href="/" aria-label="Home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {NAV.map(([h, l]) => link(h, l, "text-sm font-semibold"))}
          <Link href="/booking" className="btn btn-primary">Book Appointment</Link>
        </nav>
        <button className="btn btn-ghost px-3 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
      </div>
      <div aria-hidden className="absolute -bottom-px left-0 h-0.5 w-full origin-left bg-brand" style={{ transform: `scaleX(${progress})` }} />
      {open && (
        <nav aria-label="Mobile" className="absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto bg-ink px-5 py-4 lg:hidden">
          {NAV.map(([h, l]) => link(h, l, "display block border-b border-line py-4 text-2xl"))}
          <Link href="/booking" onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full">Book Appointment</Link>
        </nav>
      )}
    </header>
  );
}
