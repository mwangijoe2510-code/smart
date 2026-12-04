import { getKV } from "./kv";
import { HttpError } from "./http";

type Item = { id: string };
export interface Tx<T extends Item> {
  list(): Promise<T[]>;
  create(item: T): Promise<void>;
  update(id: string, patch: Partial<T>): Promise<T>;
  remove(id: string): Promise<void>;
  move(id: string, step: -1 | 1): Promise<void>;
}
export interface Collection<T extends Item> extends Tx<T> { tx<R>(fn: (tx: Tx<T>) => Promise<R>): Promise<R>; }

/** One key per item plus an ordered id list, so writes stay small. Seeds itself on first use. */
export function collection<T extends Item>(name: string, seed: () => T[]): Collection<T> {
  const idx = `c:${name}:ids`, ik = (id: string) => `c:${name}:i:${id}`;
  const raw = (): Tx<T> => {
    const kv = getKV();
    return {
      async list() { const ids = (await kv.get<string[]>(idx)) ?? []; return (await kv.mget<T>(ids.map(ik))).filter((x): x is T => x !== null); },
      async create(item) { const ids = (await kv.get<string[]>(idx)) ?? []; if (ids.includes(item.id)) throw new HttpError(409, "That record already exists."); await kv.set(ik(item.id), item); await kv.set(idx, [...ids, item.id]); },
      async update(id, patch) { const cur = await kv.get<T>(ik(id)); if (!cur) throw new HttpError(404, "That record no longer exists."); const next = { ...cur, ...patch, id }; await kv.set(ik(id), next); return next; },
      async remove(id) { const ids = (await kv.get<string[]>(idx)) ?? []; await kv.del(ik(id)); await kv.set(idx, ids.filter((x) => x !== id)); },
      async move(id, step) { const ids = (await kv.get<string[]>(idx)) ?? [], i = ids.indexOf(id), j = i + step; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; await kv.set(idx, ids); },
    };
  };
  async function ready() {
    const kv = getKV();
    if ((await kv.get(idx)) !== null) return;
    await kv.lock(`seed:${name}`, async () => {
      if ((await kv.get(idx)) !== null) return;
      const items = seed();
      for (const it of items) await kv.set(ik(it.id), it);
      await kv.set(idx, items.map((i) => i.id));
    });
  }
  const tx = async <R,>(fn: (t: Tx<T>) => Promise<R>) => { await ready(); return getKV().lock(`col:${name}`, () => fn(raw())); };
  return {
    tx,
    list: async () => { await ready(); return raw().list(); },
    create: (item) => tx((t) => t.create(item)),
    update: (id, patch) => tx((t) => t.update(id, patch)),
    remove: (id) => tx((t) => t.remove(id)),
    move: (id, step) => tx((t) => t.move(id, step)),
  };
}
