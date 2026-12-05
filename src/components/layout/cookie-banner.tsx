"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Cookie } from "lucide-react";
import { COOKIE_SETTINGS_EVENT, openCookieSettings, readConsent, writeConsent, type Consent } from "@/lib/consent";

/** First-visit cookie notice. Today the site only uses essential storage, so both buttons are honest and either one is safe. */
export function CookieBanner() {
  const [show, setShow] = useState(false), [current, setCurrent] = useState<Consent | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setCurrent(readConsent()); setShow(readConsent() === null);
    const reopen = () => { setCurrent(readConsent()); setShow(true); };
    window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
  }, []);
  useEffect(() => { if (show && current !== null) first.current?.focus(); }, [show, current]);
  if (!show) return null;
  const choose = (v: Consent) => { writeConsent(v); setCurrent(v); setShow(false); };
  return (
    <section aria-label="Cookie notice" className="rise fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl border border-brand bg-ink p-4 shadow-2xl sm:p-5 lg:bottom-5">
      <div className="flex gap-3">
        <Cookie aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-light" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl">Cookies</h2>
          <p className="mt-1 text-sm leading-relaxed text-fog">We only use the small bits of storage this site needs to work, such as remembering this choice. We don&apos;t run ads or track you across other websites. Loading the map uses Google. <Link href="/privacy" className="font-bold text-brand-light underline">Read our privacy and cookie policy</Link>.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button ref={first} type="button" className="btn btn-primary btn-sm" onClick={() => choose("accepted")}>Accept all</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose("essential")}>Essential only</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Footer link that reopens the banner so visitors can change their mind. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return <button type="button" onClick={openCookieSettings} className={className}>Cookie settings</button>;
}
