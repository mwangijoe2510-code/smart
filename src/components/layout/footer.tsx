"use client";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { telHref } from "@/lib/utils";
import { Logo } from "./logo";
import { NAV } from "./header";
import { HoursList } from "./hours";
import { GoogleLinks } from "./google-links";
import { Socials } from "./socials";
import { CookieSettingsLink } from "./cookie-banner";
import { DeveloperCredit } from "./developer-credit";

export function Footer() {
  const { settings: s } = useSettings();
  const rows = [[MapPin, s.location, ""], [Phone, s.phone, telHref(s.phone)], [Mail, s.email, s.email ? `mailto:${s.email}` : ""]] as const;
  return (
    <footer className="leather">
      <div className="brand-rule" />
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_.8fr_1.2fr]">
        <div><Logo /><p className="mt-5 max-w-sm text-sm leading-relaxed text-fog">{s.description}</p></div>
        <div><h3 className="text-xl text-brand-light">Explore</h3><ul className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">{[...NAV, ["/booking", "Book"] as const].map(([h, l]) => <li key={h}><Link href={h} className="text-fog hover:text-paper">{l}</Link></li>)}</ul></div>
        <div><h3 className="text-xl text-brand-light">Visit</h3>
          <ul className="mt-3 space-y-3 text-sm text-fog">
            {rows.filter(([, text]) => text).map(([Icon, text, href], i) => <li key={i} className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-brand-light" /><span className="whitespace-pre-line break-words">{href ? <a href={href} className="hover:text-paper">{text}</a> : text}</span></li>)}
          </ul>
          <div className="mt-4 flex gap-3 text-sm text-fog"><Clock className="mt-0.5 size-4 shrink-0 text-brand-light" /><HoursList showBadge className="min-w-0 flex-1" /></div>
          <GoogleLinks only="profile" className="mt-4" />
        </div>
      </div>
      {/* the poster's white address bar */}
      <div className="bg-paper text-ink"><div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
        <p className="display text-lg uppercase leading-snug sm:text-2xl">{s.location}{s.phone && <><br /><span className="text-brand-ink">Contact: <a href={telHref(s.phone)} className="hover:underline">{s.phone}</a></span></>}</p>
        <Socials onLight />
      </div></div>
      <div className="wrap flex flex-wrap items-center justify-between gap-3 pb-24 pt-5 text-xs text-fog lg:pb-5">
        <span>© {new Date().getFullYear()} {s.businessName}</span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2"><Link href="/privacy" className="hover:text-paper">Privacy and cookies</Link><CookieSettingsLink className="cursor-pointer hover:text-paper" /><DeveloperCredit /></span>
      </div>
    </footer>
  );
}
