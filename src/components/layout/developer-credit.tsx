import { ArrowUpRight, Scissors } from "lucide-react";

export const DEVELOPER = { name: "NOX Digital", url: "https://nox-digital-woad.vercel.app/", tagline: "Your vision. Our digital solutions.", logo: "/nox-logo.png" };

/** Small signature pill: scissors snip and the logo glows on hover. */
export function DeveloperCredit() {
  return (
    <a href={DEVELOPER.url} target="_blank" rel="noopener" title={DEVELOPER.tagline} aria-label={`Website by ${DEVELOPER.name}. Opens portfolio in a new tab`}
      className="nox-pill group inline-flex items-center gap-2 rounded-full border border-brand/30 bg-ink py-1 pl-2.5 pr-2 text-[11px] text-fog transition-colors hover:border-brand hover:text-paper">
      <Scissors aria-hidden className="nox-snip size-3 text-brand-light" />
      <span>Crafted by</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={DEVELOPER.logo} alt="NOX" width={974} height={382} className="h-4 w-auto transition-[filter] group-hover:drop-shadow-[0_0_6px_rgb(255_92_92/.85)]" />
      <ArrowUpRight aria-hidden className="size-3 text-brand-light transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
    </a>
  );
}
