"use client";
import { useSettings } from "@/hooks/use-repo";
export const Description = () => <>{useSettings().settings.description}</>;
