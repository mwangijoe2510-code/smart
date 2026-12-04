import { Photo } from "@/components/ui/photo";
import { cx } from "@/lib/utils";
import type { Barber } from "@/types/barber";
export function Avatar({ barber, className }: { barber: Pick<Barber, "image" | "name">; className?: string }) {
  if (barber.image) return <Photo src={barber.image} alt={barber.name} className={className} />;
  return (<div role="img" aria-label={`${barber.name}: photo to be added`} className={cx("grid place-items-center overflow-hidden bg-smoke", className)}><span className="display grid aspect-square h-3/5 max-h-28 place-items-center rounded-full border border-brand/60 text-3xl text-brand-light">{barber.name.trim().split(/\s+/).pop()?.[0] ?? "B"}</span></div>);
}
