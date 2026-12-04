"use client";
import { useEffect, useRef, useState } from "react";
import { Scissors } from "lucide-react";
import { cx } from "@/lib/utils";

/** Image with a branded fallback so a missing or offline photo never shows a broken icon. */
export function Photo({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setFailed(false);
    const i = ref.current;
    if (i && i.complete && i.naturalWidth === 0) setFailed(true); // failed before hydration
  }, [src]);
  return (
    <div className={cx("overflow-hidden bg-smoke", !/\b(absolute|fixed)\b/.test(className ?? "") && "relative", className)}>
      <div aria-hidden className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(212_175_95/.05)_14px_15px)]"><Scissors className="size-7 text-brand-light/50" /></div>
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={src} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  );
}
