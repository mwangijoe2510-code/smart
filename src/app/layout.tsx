import "@fontsource-variable/oswald";
import "@fontsource-variable/manrope";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/ui/toast";

// Set NEXT_PUBLIC_SITE_URL for a custom domain; Vercel supplies its own address automatically.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const business = {
  "@context": "https://schema.org", "@type": "HairSalon", name: "SMART B HAIR CLINIC",
  address: { "@type": "PostalAddress", streetAddress: "E.T Centre, Ronald Ngala Street", addressLocality: "Eldoret City", addressCountry: "KE" },
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  authors: [{ name: "NOX Digital", url: "https://nox-digital-woad.vercel.app/" }],
  creator: "NOX Digital",
  openGraph: { type: "website", locale: "en_KE", siteName: "SMART B HAIR CLINIC", images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: "SMART B sign in lights above three barber chairs" }] },
  twitter: { card: "summary_large_image" },
  title: { default: "SMART B HAIR CLINIC | Premium Barbershop in Eldoret", template: "%s | SMART B HAIR CLINIC" },
  description: "Professional grooming and precision cuts at SMART B HAIR CLINIC, E.T Centre, Ronald Ngala Street, Eldoret City, Kenya.",
};
export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" data-scroll-behavior="smooth"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} /><ToastProvider>{children}</ToastProvider></body></html>);
}
