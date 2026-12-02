import type { Metadata } from "next";
import { Shell } from "@/components/dashboard/shell";
export const metadata: Metadata = { title: "Admin (prototype)", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
