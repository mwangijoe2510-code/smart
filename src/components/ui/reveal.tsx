"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";

/** Fades content in on scroll. Only hides things that start below the screen, so nothing is lost without JavaScript. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setHidden(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setHidden(false); io.disconnect(); } }, { rootMargin: "0px 0px -60px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={cx("reveal", hidden && "reveal-hidden", className)}>{children}</div>;
}
