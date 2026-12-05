"use client";
import { useEffect, useState } from "react";
import { useSettings } from "@/hooks/use-repo";
import { describeShopHours, openStatus } from "@/lib/shop-hours";
import { cx } from "@/lib/utils";

/** "Open now, closes 8:00 PM" pill, refreshed every minute (Nairobi time). */
export function OpenBadge({ className }: { className?: string }) {
  const { settings } = useSettings();
  const [now, setNow] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => { const tick = () => setNow(openStatus(settings.shopHours)); tick(); const t = setInterval(tick, 60_000); return () => clearInterval(t); }, [settings.shopHours]);
  if (!now) return null;
  return <span role="status" className={cx("inline-flex items-center gap-2 text-xs font-bold", now.open ? "text-emerald-300" : "text-fog", className)}><span aria-hidden className={cx("size-2 rounded-full", now.open ? "bg-emerald-400" : "bg-steel")} />{now.text}</span>;
}

/** Weekly hours table. `tone` adapts to dark or light backgrounds. */
export function HoursList({ className, showBadge }: { className?: string; showBadge?: boolean }) {
  const { settings: s } = useSettings();
  return (
    <div className={className}>
      {showBadge && <OpenBadge className="mb-2" />}
      <ul className="space-y-1">{describeShopHours(s.shopHours).map(({ days, hours }) => <li key={days} className="flex justify-between gap-6"><span>{days}</span><span className={hours === "Closed" ? "text-fog" : "font-semibold"}>{hours}</span></li>)}</ul>
      {s.openingHours.trim() && <p className="mt-2 whitespace-pre-line text-xs text-fog">{s.openingHours}</p>}
    </div>
  );
}
