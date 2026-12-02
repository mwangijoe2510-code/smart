"use client";
import { useSettings } from "@/hooks/use-repo";
import { cx } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const { settings } = useSettings();
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={settings.logo || "/logo.png"} alt={`${settings.businessName} logo`} width={720} height={720} className={cx("shrink-0 rounded-full bg-black object-contain ring-1 ring-gold/70", className)} />;
}
export function Logo() {
  const { settings } = useSettings();
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-14" />
      <span className="display text-sm leading-tight tracking-[0.08em] text-paper sm:text-[15px]">{settings.businessName}</span>
    </span>
  );
}
