"use client";
import { MessageCircle } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { whatsappLink } from "@/lib/validation";

/** Floating "Chat on WhatsApp" button. Appears only when a WhatsApp link is set in Admin → Settings. */
export function WhatsAppFab() {
  const { settings: s } = useSettings();
  const href = whatsappLink(s.whatsapp, `Hello ${s.businessName}, I have a question.`);
  if (!href) return null;
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-extrabold text-ink shadow-lg transition-transform hover:scale-105 lg:bottom-6"><MessageCircle className="size-5" /><span className="hidden sm:inline">Chat on WhatsApp</span></a>;
}
