import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { QuickBar } from "@/components/layout/quick-bar";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[90] focus:bg-brand focus:p-3 focus:text-paper">Skip to content</a><Header /><main id="main">{children}</main><Footer /><QuickBar /><WhatsAppFab /><CookieBanner /></>);
}
