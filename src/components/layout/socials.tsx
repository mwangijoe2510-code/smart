"use client";
import { AtSign, MessageCircle, Music2, ThumbsUp } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { cx } from "@/lib/utils";
import { safeUrl } from "@/lib/validation";

/** Only links the shop has filled in are shown. */
export function Socials({ onLight, heading }: { onLight?: boolean; heading?: string }) {
  const { settings: s } = useSettings();
  const items = ([["Instagram", s.instagram, AtSign], ["Facebook", s.facebook, ThumbsUp], ["TikTok", s.tiktok, Music2], ["WhatsApp", s.whatsapp, MessageCircle]] as const).filter(([, url]) => safeUrl(url));
  if (!items.length) return null;
  return (
    <div>
      {heading && <h2 className="mb-3 mt-8 text-2xl">{heading}</h2>}
      <ul className="flex flex-wrap gap-2">
        {items.map(([name, url, Icon]) => <li key={name}><a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" className={cx("btn btn-sm border", onLight ? "border-ink/40 text-ink hover:bg-ink hover:text-paper" : "btn-ghost")}><Icon className="size-3.5" />{name}</a></li>)}
      </ul>
    </div>
  );
}
