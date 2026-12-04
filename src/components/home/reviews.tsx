"use client";
import { useRepo } from "@/hooks/use-repo";
import { reviewRepo } from "@/services/content-service";
import { Empty, Loading, Stars } from "@/components/ui/misc";

export function Reviews() {
  const { data, loading } = useRepo(reviewRepo);
  const list = data.filter((r) => r.published);
  if (loading) return <Loading />;
  if (!list.length) return <Empty title="Reviews coming soon">Customer feedback will appear here.</Empty>;
  return (<ul className="grid gap-4 md:grid-cols-3">{list.slice(0, 6).map((r) => (
    <li key={r.id} className="border-t border-brand/60 pt-5"><div className="flex items-center justify-between"><Stars n={r.rating} />{r.isDemo && <span className="border border-brand/50 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-brand-light">PLACEHOLDER</span>}</div><blockquote className="mt-4 text-sm leading-relaxed text-fog">{r.text}</blockquote><p className="mt-4 text-sm font-bold">{r.author}</p></li>
  ))}</ul>);
}
