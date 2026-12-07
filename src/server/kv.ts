import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { HttpError } from "./http";

/** Minimal key-value store. Two backends: Upstash/Vercel Redis over REST (hosted), or a JSON file (own server, local). */
export interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
  mget<T>(keys: string[]): Promise<(T | null)[]>;
  lock<T>(name: string, fn: () => Promise<T>): Promise<T>;
  readonly kind: "redis" | "file";
}

function fileKV(): KV {
  const file = process.env.DATA_FILE || join(process.cwd(), ".data", "db.json");
  let cache: Record<string, string> = {};
  let loading: Promise<Record<string, string>> | null = null; // one shared load, so parallel first requests cannot overwrite each other
  const load = () => (loading ??= readFile(file, "utf8").then((t) => (cache = JSON.parse(t) as Record<string, string>), () => cache));
  let writing: Promise<void> = Promise.resolve();
  const flush = () => (writing = writing.then(async () => { await mkdir(dirname(file), { recursive: true }); const tmp = `${file}.tmp`; await writeFile(tmp, JSON.stringify(cache)); await rename(tmp, file); }));
  const tails = new Map<string, Promise<unknown>>();
  return {
    kind: "file",
    async get<T>(k: string) { const v = (await load())[k]; return v === undefined ? null : (JSON.parse(v) as T); },
    async set(k, v) { (await load())[k] = JSON.stringify(v); await flush(); },
    async del(k) { delete (await load())[k]; await flush(); },
    async mget<T>(ks: string[]) { const d = await load(); return ks.map((k) => (d[k] === undefined ? null : (JSON.parse(d[k]) as T))); },
    async lock<T>(name: string, fn: () => Promise<T>) {
      const prev = tails.get(name) ?? Promise.resolve();
      let release!: () => void;
      tails.set(name, prev.then(() => new Promise<void>((r) => (release = r))));
      await prev;
      try { return await fn(); } finally { release(); }
    },
  };
}

function redisKV(url: string, token: string): KV {
  async function cmd(args: (string | number)[]) {
    const res = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(args), cache: "no-store" });
    const body = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
    if (!res.ok || body.error) throw new Error(`Redis: ${body.error ?? res.status}`);
    return body.result;
  }
  const parse = <T,>(v: unknown) => (typeof v === "string" ? (JSON.parse(v) as T) : null);
  return {
    kind: "redis",
    async get<T>(k: string) { return parse<T>(await cmd(["GET", k])); },
    async set(k, v) { await cmd(["SET", k, JSON.stringify(v)]); },
    async del(k) { await cmd(["DEL", k]); },
    async mget<T>(ks: string[]) { return ks.length ? ((await cmd(["MGET", ...ks])) as unknown[]).map((v) => parse<T>(v)) : []; },
    async lock<T>(name: string, fn: () => Promise<T>) {
      const key = `lock:${name}`, token = randomUUID();
      for (let i = 0; ; i++) {
        if ((await cmd(["SET", key, token, "NX", "EX", 15])) === "OK") break;
        if (i > 60) throw new HttpError(503, "The system is busy. Please try again in a moment.");
        await new Promise((r) => setTimeout(r, 120));
      }
      try { return await fn(); }
      finally { await cmd(["EVAL", "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", 1, key, token]).catch(() => {}); }
    },
  };
}

const g = globalThis as { __smartbKV?: KV };
export function getKV(): KV {
  if (g.__smartbKV) return g.__smartbKV;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (url && token) g.__smartbKV = redisKV(url, token);
  else if (process.env.VERCEL) throw new HttpError(503, "The booking database is not connected yet. Please call the shop.");
  else g.__smartbKV = fileKV();
  return g.__smartbKV;
}
