"use client";
import { useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";

/** Keyless Google Maps embed, loaded only on request. */
export function MapPanel() {
  const { settings } = useSettings();
  const [show, setShow] = useState(false);
  const q = encodeURIComponent(settings.location);
  return (
    <div>
      <div className="relative grid min-h-72 place-items-center overflow-hidden border border-gold/50 bg-coal bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-[size:44px_44px]">
        {show ? <iframe title="Map showing the shop's address" src={`https://maps.google.com/maps?q=${q}&output=embed`} className="absolute inset-0 size-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : (
          <div className="m-4 max-w-xs border border-line bg-ink p-5 text-center"><MapPin className="mx-auto size-7 text-gold" /><p className="mt-2 text-sm">{settings.location}</p><button className="btn btn-gold btn-sm mt-3" onClick={() => setShow(true)}>Load map</button></div>
        )}
      </div>
      <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-3">Open in Google Maps<ExternalLink className="size-4" /></a>
    </div>
  );
}
export function VisitDetails() {
  const { settings: s } = useSettings();
  return (<dl className="space-y-4 text-sm">{[["Location", s.location], ["Phone", s.phone], ["Email", s.email], ["Opening hours", s.openingHours]].map(([k, v]) => <div key={k} className="border-b border-line pb-3"><dt className="text-xs font-bold text-gold">{k}</dt><dd className="mt-1 whitespace-pre-line break-words">{v}</dd></div>)}</dl>);
}
