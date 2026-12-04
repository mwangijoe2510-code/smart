import type { Metadata } from "next";
import { Shell } from "@/components/dashboard/shell";
export const metadata: Metadata = { title: "Staff area", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
