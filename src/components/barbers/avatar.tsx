import { Photo } from "@/components/ui/photo";
import { cx } from "@/lib/utils";
import type { Barber } from "@/types/barber";

/** Barber photo, or a branded monogram until the shop uploads one (Admin → Barbers). */
export function Avatar({ barber, className, compact }: { barber: Pick<Barber, "image" | "name">; className?: string; compact?: boolean }) {
  if (barber.image) return <Photo src={barber.image} alt={compact ? "" : barber.name} className={className} />;
  const initial = barber.name.replace(/^sample\s+/i, "").trim().charAt(0).toUpperCase() || "B";
  return (
    <div role="img" aria-label={`${barber.name}: photo to be added`} className={cx("leather grid place-items-center overflow-hidden", className)}>
      <div className="grid place-items-center gap-3 text-center">
        <span className={cx("display grid place-items-center rounded-full border-2 border-brand/70 bg-ink/60 text-brand-light", compact ? "size-9 text-lg" : "size-24 text-6xl")}>{initial}</span>
        {!compact && <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-steel">Photo coming soon</span>}
      </div>
    </div>
  );
}
