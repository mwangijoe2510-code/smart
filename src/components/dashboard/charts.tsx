import { cx } from "@/lib/utils";

/** Red first (the brand), then lighter and neutral tones so slices stay apart on black. */
export const PALETTE = ["#d50000", "#f5f5f5", "#ff6b6b", "#8f8f8f", "#9b0000", "#cfcfcf", "#5e5e5e"];

export function LineChart({ points, format = String, label, second }: { points: { label: string; value: number }[]; format?: (n: number) => string; label: string; second?: { label: string; values: number[] } }) {
  const W = 640, H = 260, L = 8, R = 8, T = 22, B = 34;
  const max = Math.max(1, ...points.map((p) => p.value), ...(second?.values ?? [0]));
  const step = points.length > 1 ? (W - L - R) / (points.length - 1) : 0;
  const x = (i: number) => L + i * step, y = (v: number) => T + (H - T - B) * (1 - v / max);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const vals = points.map((p) => p.value), every = Math.ceil(points.length / 7);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={L} x2={W - R} y1={y(max * g)} y2={y(max * g)} stroke="#2a2a2a" strokeWidth="1" />)}
        <text x={L} y="12" fontSize="14" fill="#b5b5b5">{format(max)}</text>
        <path d={`${path(vals)} L${x(vals.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill="#d50000" opacity=".16" />
        {second && <path d={path(second.values)} fill="none" stroke="#f5f5f5" strokeWidth="2" strokeDasharray="5 4" />}
        <path d={path(vals)} fill="none" stroke="#d50000" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => <g key={p.label}><circle cx={x(i)} cy={y(p.value)} r="4.5" fill="#0a0a0a" stroke="#d50000" strokeWidth="2.5"><title>{`${p.label}: ${format(p.value)}`}</title></circle>
          {i % every === 0 && <text x={x(i)} y={H - 9} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} fontSize="15" fill="#b5b5b5">{p.label}</text>}</g>)}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-xs text-fog"><span className="flex items-center gap-1.5"><i className="inline-block h-1 w-5 bg-brand" />Highest point {format(Math.max(...vals))}</span>{second && <span className="flex items-center gap-1.5"><i className="inline-block h-0.5 w-5 border-t-2 border-dashed border-paper" />{second.label}</span>}</figcaption>
    </figure>
  );
}

export function Donut({ slices, format = String, label, centre }: { slices: { label: string; value: number }[]; format?: (n: number) => string; label: string; centre?: { big: string; small: string } }) {
  const total = slices.reduce((n, s) => n + s.value, 0) || 1, R = 70, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="grid min-w-0 items-center gap-6">
      <svg viewBox="0 0 200 200" role="img" aria-label={label} className="mx-auto w-56 -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="#1c1c1c" strokeWidth="34" />
        {slices.map((s, i) => { const len = (s.value / total) * C, el = <circle key={s.label} cx="100" cy="100" r={R} fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="34" strokeDasharray={`${Math.max(0, len - 1.5)} ${C}`} strokeDashoffset={-acc}><title>{`${s.label}: ${format(s.value)}`}</title></circle>; acc += len; return el; })}
        {centre && <g transform="rotate(90 100 100)"><text x="100" y="104" textAnchor="middle" fontSize="26" fontWeight="900" fill="#f5f5f5">{centre.big}</text><text x="100" y="124" textAnchor="middle" fontSize="11" fill="#b5b5b5">{centre.small}</text></g>}
      </svg>
      <ul className="space-y-2 text-sm">{slices.map((s, i) => <li key={s.label} className="flex items-center gap-3"><i className="size-3 shrink-0 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} /><span className="min-w-0 flex-1 truncate">{s.label}</span><span className="shrink-0 font-bold">{format(s.value)}</span><span className="w-10 shrink-0 text-right text-xs text-fog">{Math.round((s.value / total) * 100)}%</span></li>)}</ul>
    </div>
  );
}

export function StackedColumns({ rows, label }: { rows: { label: string; a: number; b: number }[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.a + r.b));
  return (
    <figure>
      <div role="img" aria-label={label} className="flex h-56 items-end gap-3 border-b border-line pb-0">
        {rows.map((r) => <div key={r.label} className="flex h-full flex-1 flex-col justify-end" title={`${r.label}: ${r.a} new, ${r.b} returning`}>
          <span className="mb-1 text-center text-xs font-bold">{r.a + r.b}</span>
          <div className="bg-paper" style={{ height: `${(r.b / max) * 100}%` }} /><div className="bg-brand" style={{ height: `${(r.a / max) * 100}%` }} /></div>)}
      </div>
      <div className="mt-2 flex gap-3">{rows.map((r) => <span key={r.label} className="flex-1 text-center text-xs text-fog">{r.label}</span>)}</div>
      <figcaption className="mt-3 flex gap-4 text-xs text-fog"><span className="flex items-center gap-1.5"><i className="size-3 bg-brand" />New customers</span><span className="flex items-center gap-1.5"><i className="size-3 bg-paper" />Returning customers</span></figcaption>
    </figure>
  );
}

export function Heatmap({ hours, grid, days }: { hours: number[]; grid: number[][]; days: string[] }) {
  const max = Math.max(1, ...grid.flat());
  const hour = (h: number) => `${h % 12 || 12}${h < 12 ? "a" : "p"}`;
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="overflow-x-auto"><table aria-label="Busiest days and hours" className="w-full min-w-[520px] border-separate border-spacing-1 text-xs">
      <thead><tr><th className="w-10" />{hours.map((h) => <th key={h} className="font-normal text-fog">{hour(h)}</th>)}</tr></thead>
      <tbody>{order.map((d) => <tr key={d}><th scope="row" className="text-left font-bold">{days[d]}</th>{grid[d].map((n, i) => <td key={i} title={`${days[d]} ${hour(hours[i])}: ${n}`} className={cx("h-8 rounded-sm text-center font-bold", n ? "text-paper" : "text-transparent")} style={{ background: n ? `rgba(213,0,0,${0.25 + 0.75 * (n / max)})` : "#161616" }}>{n || "·"}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
