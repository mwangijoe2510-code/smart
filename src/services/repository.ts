/**
 * Data-access contract. Every screen talks to this interface only.
 * To move to Supabase, write `supabaseRepository()` with the same methods and swap it in the *-service.ts files.
 */
import { readJSON, removeKey, storageKey, writeJSON } from "@/lib/storage";

export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>;
  create(item: T): Promise<void>;
  update(id: string, patch: Partial<T>): Promise<void>;
  remove(id: string): Promise<void>;
  /** Shift an item one place earlier (-1) or later (1) in display order. */
  move(id: string, step: -1 | 1): Promise<void>;
  reset(): Promise<void>;
  subscribe(fn: () => void): () => void;
}

export function localRepository<T extends { id: string }>(key: string, seed: () => T[]): Repository<T> {
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());
  const load = (): T[] => {
    const stored = readJSON<T[]>(key);
    if (Array.isArray(stored)) return stored;
    const initial = seed();
    try { writeJSON(key, initial); } catch { /* storage full: serve seed */ }
    return initial;
  };
  const save = (items: T[]) => { writeJSON(key, items); emit(); };
  return {
    async list() { return load(); },
    async create(item) { save([...load(), item]); },
    async update(id, patch) {
      const items = load();
      if (!items.some((x) => x.id === id)) throw new Error("That record no longer exists.");
      save(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    },
    async remove(id) { save(load().filter((x) => x.id !== id)); },
    async move(id, step) {
      const items = load(), i = items.findIndex((x) => x.id === id), j = i + step;
      if (i < 0 || j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
      save(items);
    },
    async reset() { removeKey(key); emit(); },
    subscribe(fn) {
      listeners.add(fn);
      const onStorage = (e: StorageEvent) => { if (e.key === storageKey(key) || e.key === null) fn(); };
      window.addEventListener("storage", onStorage);
      return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
    },
  };
}
