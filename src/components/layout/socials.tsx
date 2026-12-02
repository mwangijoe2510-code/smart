"use client";
import { AtSign, MessageCircle, Music2, ThumbsUp } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { safeUrl } from "@/lib/validation";

export function Socials() {
  const { settings: s } = useSettings();
  const items = [["Instagram", s.instagram, AtSign], ["Facebook", s.facebook, ThumbsUp], ["TikTok", s.tiktok, Music2], ["WhatsApp", s.whatsapp, MessageCircle]] as const;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(([name, url, Icon]) => <li key={name}>{safeUrl(url)
        ? <a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><Icon className="size-3.5" />{name}</a>
        : <span className="flex items-center gap-1.5 border border-dashed border-line px-2.5 py-1.5 text-xs text-fog"><Icon className="size-3.5" />{name}: link to be added</span>}</li>)}
    </ul>
  );
}
