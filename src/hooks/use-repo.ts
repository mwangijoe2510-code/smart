"use client";
import { useEffect, useState } from "react";
import type { Repository } from "@/services/repository";
import { settingsRepo } from "@/services/content-service";
import { defaultSettings } from "@/data/demo-settings";

export function useRepo<T extends { id: string }>(repo: Repository<T>) {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const load = () => repo.list().then((d) => alive && setData(d)).catch(() => alive && setError("Could not load data."));
    load();
    const off = repo.subscribe(load);
    return () => { alive = false; off(); };
  }, [repo]);
  return { data: data ?? [], loading: data === null && !error, error };
}
export function useSettings() {
  const { data, loading } = useRepo(settingsRepo);
  return { settings: { ...defaultSettings, ...data[0] }, loading };
}
