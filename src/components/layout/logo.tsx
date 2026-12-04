"use client";
import { useSettings } from "@/hooks/use-repo";
import { cx } from "@/lib/utils";

/** The shop logo. Uses the logo uploaded in admin settings, else the supplied one. */
export function LogoMark({ className }: { className?: string }) {
  const { settings } = useSettings();
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={settings.logo || "/logo-wide.png"} alt={`${settings.businessName} logo`} width={1022} height={654} className={cx("w-auto shrink-0 object-contain", className)} />;
}
export function Logo() { return <LogoMark className="h-12 sm:h-14" />; }
