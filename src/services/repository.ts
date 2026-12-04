/**
 * Data-access contract. Every screen talks to this interface only.
 * The data lives on the server (see src/app/api); this is the browser-side client for it.
 */
import { api } from "@/lib/api";

export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>;
  create(item: T): Promise<void>;
  update(id: string, patch: Partial<T>): Promise<void>;
  remove(id: string): Promise<void>;
  /** Shift an item one place earlier (-1) or later (1) in display order. */
  move(id: string, step: -1 | 1): Promise<void>;
  /** Tell every screen using this data to reload. */
  refresh(): void;
  subscribe(fn: () => void): () => void;
}

const POLL_MS = 30_000;

export function remoteRepository<T extends { id: string }>(url: string, opts: { readOnly?: boolean; resource?: string } = {}): Repository<T> {
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());
  const base = opts.resource ? `/api/data/${opts.resource}` : "";
  const fail = () => Promise.reject(new Error("This data is read-only."));
  const write = <R,>(fn: () => Promise<R>) => fn().then((r) => { emit(); return r; });
  return {
    list: () => api<T[]>(url),
    create: opts.readOnly ? fail : (item) => write(() => api(base, { method: "POST", body: item })).then(() => undefined),
    update: opts.readOnly ? fail : (id, patch) => write(() => api(`${base}/${encodeURIComponent(id)}`, { method: "PATCH", body: patch })).then(() => undefined),
    remove: opts.readOnly ? fail : (id) => write(() => api(`${base}/${encodeURIComponent(id)}`, { method: "DELETE" })).then(() => undefined),
    move: opts.readOnly ? fail : (id, step) => write(() => api(`${base}/${encodeURIComponent(id)}`, { method: "PATCH", body: { __move: step } })).then(() => undefined),
    refresh: emit,
    subscribe(fn) {
      listeners.add(fn);
      const tick = () => { if (document.visibilityState === "visible") fn(); };
      const timer = window.setInterval(tick, POLL_MS);
      document.addEventListener("visibilitychange", tick);
      return () => { listeners.delete(fn); window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
    },
  };
}
