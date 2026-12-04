"use client";
import { useRef } from "react";
import { Upload } from "lucide-react";
import { cx, fileToDataUrl } from "@/lib/utils";
import { formatDate, formatTime } from "@/lib/time";
import { safeUrl } from "@/lib/validation";
import type { Booking, BookingStatus } from "@/types/booking";
import { useToast } from "@/components/ui/toast";
import { Photo } from "@/components/ui/photo";

export const Title = ({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl">{title}</h1>{text && <p className="mt-1 text-sm text-fog">{text}</p>}</div>{children}</div>
);
const tone: Record<BookingStatus, string> = { pending: "border-brand/60 text-brand-light", confirmed: "border-brand-light/60 text-brand-light", completed: "border-brand bg-brand/15 text-brand-light", cancelled: "border-red-400/50 text-red-300" };
export const Badge = ({ status }: { status: BookingStatus }) => <span className={cx("inline-block whitespace-nowrap rounded-[3px] border px-2 py-0.5 text-xs font-bold capitalize", tone[status])}>{status}</span>;
export const Stat = ({ label, value, note }: { label: string; value: string | number; note?: string }) => (<div className="panel border-t-2 border-t-brand/70 p-4"><p className="text-xs font-bold text-fog">{label}</p><p className="display mt-2 break-words text-2xl sm:text-3xl">{value}</p>{note && <p className="mt-1 text-xs text-fog">{note}</p>}</div>);

export function BookingRows({ list, onOpen }: { list: Booking[]; onOpen?: (b: Booking) => void }) {
  return (<ul className="divide-y divide-line">{list.map((b) => {
    const body = (<><span className="min-w-0"><span className="block truncate font-bold">{b.customer.name}</span><span className="block truncate text-xs text-fog">{b.lines.map((l) => l.name).join(", ")} · {b.barberName}</span></span><span className="shrink-0 text-right"><span className="block text-xs text-fog">{formatDate(b.date, { day: "numeric", month: "short" })}, {formatTime(b.time)}</span><Badge status={b.status} /></span></>);
    return <li key={b.id}>{onOpen ? <button onClick={() => onOpen(b)} className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-sm hover:bg-smoke">{body}</button> : <div className="flex items-center justify-between gap-3 py-3 text-sm">{body}</div>}</li>;
  })}</ul>);
}

/** Paste a link or upload (resized before saving). */
export function ImageInput({ value, onChange, label = "Image", error }: { value: string; onChange: (v: string) => void; label?: string; error?: string }) {
  const file = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const uploaded = value.startsWith("data:");
  return (
    <div><span className="label">{label}</span>
      <div className="flex gap-3">
        <Photo src={value} alt="Preview" className="size-20 shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <input aria-label={`${label} link`} className="field" placeholder="https://…" value={uploaded ? "" : value} onChange={(e) => onChange(e.target.value)} />
          <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}><Upload className="size-3.5" />Upload</button>{value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>Remove</button>}{uploaded && <span className="self-center text-xs text-brand-light">Uploaded file</span>}</div>
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { onChange(await fileToDataUrl(f)); } catch (x) { toast(x instanceof Error ? x.message : "Upload failed", true); } }} />
        </div>
      </div>{error && <span role="alert" className="mt-1 block text-xs text-red-300">{error}</span>}
    </div>
  );
}
export const validImage = (v: string) => v === "" || /^\/(images\/|logo)/.test(v) || v.startsWith("data:image/") || !!safeUrl(v);
export const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (<label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-brand" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>);

/** CSS bar chart; the table view carries the exact figures. */
export function Bars({ rows, format = String, label }: { rows: { label: string; value: number }[]; format?: (n: number) => string; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (<ul aria-label={label} className="space-y-2">{rows.map((r) => (<li key={r.label} className="grid grid-cols-[96px_1fr] items-center gap-3 text-xs sm:grid-cols-[130px_1fr]"><span className="truncate text-fog">{r.label}</span><span className="flex items-center gap-2" title={`${r.label}: ${format(r.value)}`}><span className="block h-4 rounded-r-[3px] bg-brand" style={{ width: `calc((100% - 5.5rem) * ${r.value / max})`, minWidth: r.value ? 3 : 0 }} /><span className="whitespace-nowrap font-bold">{format(r.value)}</span></span></li>))}</ul>);
}
export function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-brand/50 text-xs text-brand-light">{head.map((h) => <th key={h} className="whitespace-nowrap px-2 py-2">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-b border-line">{r.map((c, j) => <td key={j} className="whitespace-nowrap px-2 py-2">{c}</td>)}</tr>)}</tbody></table></div>);
}
