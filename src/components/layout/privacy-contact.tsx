"use client";
import { useSettings } from "@/hooks/use-repo";
import { telHref } from "@/lib/utils";

export function PrivacyContact() {
  const { settings: s } = useSettings();
  return (
    <div className="mt-3 space-y-1 leading-relaxed text-fog">
      <p className="font-bold text-paper">{s.businessName}</p>
      <p>{s.location}</p>
      {s.phone && <p>Phone: <a className="text-brand-light underline" href={telHref(s.phone)}>{s.phone}</a></p>}
      {s.email && <p>Email: <a className="text-brand-light underline" href={`mailto:${s.email}`}>{s.email}</a></p>}
    </div>
  );
}
