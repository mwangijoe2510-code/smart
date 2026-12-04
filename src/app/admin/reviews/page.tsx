"use client";
import { useState } from "react";
import { useRepo } from "@/hooks/use-repo";
import { reviewRepo } from "@/services/content-service";
import type { Review } from "@/types/review";
import { Title } from "@/components/dashboard/shared";
import { Confirm, Empty, Loading, Stars } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

export default function Page() {
  const { data, loading } = useRepo(reviewRepo);
  const [filter, setFilter] = useState("all"); const [del, setDel] = useState<Review | null>(null);
  const run = useAction();
  if (loading) return <Loading />;
  const list = data.filter((r) => filter === "all" || (filter === "published") === r.published);
  return (<>
    <Title title="Reviews" text="Customers submit reviews on the website. Nothing shows publicly until you press Publish." />
    <select aria-label="Filter reviews" className="field mb-4 max-w-xs" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All reviews</option><option value="published">Published</option><option value="hidden">Waiting / hidden</option></select>
    {!list.length && <Empty title="No reviews here yet">New reviews from the website appear here for you to approve.</Empty>}
    <ul className="space-y-3">{list.map((r) => <li key={r.id} className="panel p-4"><div className="flex flex-wrap items-center gap-3"><p className="font-bold">{r.author}</p><Stars n={r.rating} />{r.isDemo && <span className="border border-brand/50 px-2 text-[10px] font-extrabold text-brand-light">DEMO</span>}<span className={r.published ? "text-xs text-brand-light" : "text-xs text-fog"}>{r.published ? "Published" : "Waiting for approval"}</span></div><p className="mt-2 text-sm text-fog">{r.text}</p><div className="mt-3 flex gap-2"><button className="btn btn-ghost btn-sm" onClick={() => run(() => reviewRepo.update(r.id, { published: !r.published }), r.published ? "Review hidden." : "Review published.")}>{r.published ? "Hide" : "Publish"}</button><button className="btn btn-danger btn-sm" onClick={() => setDel(r)}>Delete</button></div></li>)}</ul>
    {del && <Confirm title="Delete review?" message="This removes the review permanently." onClose={() => setDel(null)} onConfirm={() => run(() => reviewRepo.remove(del.id), "Review deleted.")} />}
  </>);
}
