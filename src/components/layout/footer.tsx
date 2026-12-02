"use client";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { Logo, LogoMark } from "./logo";
import { NAV } from "./header";
import { Socials } from "./socials";
import { DeveloperCredit } from "./developer-credit";

export function Footer() {
  const { settings: s } = useSettings();
  return (
    <footer className="bg-coal">
      <div className="gold-rule" />
      <div className="flex flex-col items-center gap-3 border-b border-line px-5 py-10 text-center"><LogoMark className="size-32" /><p className="display text-xl text-gold">Hair clinic for smart people</p></div>
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_.8fr_1.2fr]">
        <div><Logo /><p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">{s.description}</p><div className="mt-5"><Socials /></div></div>
        <div><h3 className="text-lg text-gold">Explore</h3><ul className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">{[...NAV, ["/booking", "Book"] as const].map(([h, l]) => <li key={h}><Link href={h} className="text-fog hover:text-gold-light">{l}</Link></li>)}</ul></div>
        <div><h3 className="text-lg text-gold">Visit</h3>
          <ul className="mt-3 space-y-3 text-sm text-fog">
            {[[MapPin, s.location], [Phone, s.phone], [Mail, s.email], [Clock, s.openingHours]].map(([Icon, text], i) => { const I = Icon as typeof MapPin; return <li key={i} className="flex gap-3"><I className="mt-0.5 size-4 shrink-0 text-gold" /><span className="whitespace-pre-line break-words">{text as string}</span></li>; })}
          </ul>
        </div>
      </div>
      <div className="border-t border-line"><div className="wrap flex flex-wrap items-center justify-between gap-3 pb-24 pt-5 text-xs text-fog lg:pb-5"><span>© {new Date().getFullYear()} {s.businessName}. Website preview: bookings are a local demo.</span><span className="flex items-center gap-4"><Link href="/admin" className="hover:text-gold-light">Admin prototype</Link><DeveloperCredit /></span></div></div>
    </footer>
  );
}
