"use client";
import { useState } from "react";
import { MessageSquarePlus, Quote, Star } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { api } from "@/lib/api";
import { cx } from "@/lib/utils";
import { reviewRepo } from "@/services/content-service";
import { GoogleLinks } from "@/components/layout/google-links";
import { Field, Loading, Stars } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

function ReviewForm() {
  const [v, setV] = useState({ author: "", text: "", rating: 0, website: "" });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  const run = useAction();
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (v.author.trim().length < 2) return setErr("Enter your name.");
    if (!v.rating) return setErr("Choose a star rating.");
    if (v.text.trim().length < 10) return setErr("Write a little more (at least 10 characters).");
    setBusy(true);
    const ok = await run(() => api("/api/reviews", { method: "POST", body: v }), "Thank you! Your review was sent.");
    setBusy(false);
    if (ok) { setSent(true); setV({ author: "", text: "", rating: 0, website: "" }); }
  }
  if (sent) return <div role="status" className="panel grid place-items-center p-8 text-center"><MessageSquarePlus className="size-10 text-brand-light" /><h3 className="mt-3 text-2xl">Thank you!</h3><p className="mt-2 text-sm text-fog">Your review was sent to the shop. It appears on the website once it has been approved.</p><button className="btn btn-ghost mt-4" onClick={() => setSent(false)}>Write another</button></div>;
  return (
    <form onSubmit={submit} noValidate className="panel space-y-4 p-5 sm:p-6">
      <div><h3 className="text-2xl">Share your visit</h3><p className="mt-1 text-sm text-fog">Been to SMART B? Tell others what it was like.</p></div>
      <fieldset><legend className="label">Your rating</legend>
        <div role="radiogroup" aria-label="Star rating" className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={v.rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setV({ ...v, rating: n })} className="cursor-pointer rounded p-1 transition-transform hover:scale-110"><Star className={cx("size-8", n <= v.rating ? "fill-brand text-brand-light" : "text-steel")} /></button>)}</div></fieldset>
      <Field label="Your name"><input className="field" autoComplete="name" maxLength={60} value={v.author} onChange={(e) => setV({ ...v, author: e.target.value })} /></Field>
      <Field label="Your review"><textarea className="field" rows={4} maxLength={600} value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} /></Field>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-0 opacity-0" name="website" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
      {err && <p role="alert" className="text-sm text-red-300">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send review"}</button>
      <p className="text-xs text-fog">Reviews are checked by the shop before they are shown.</p>
    </form>
  );
}

export function Reviews() {
  const { data, loading } = useRepo(reviewRepo);
  const list = data.filter((r) => r.published).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (loading) return <Loading />;
  const avg = list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_.8fr]">
      <div>
        {list.length ? (<>
          <div className="mb-6 flex items-center gap-4 border-b border-line pb-5"><p className="display text-5xl text-brand-light">{avg.toFixed(1)}</p><div><Stars n={Math.round(avg)} /><p className="mt-1 text-sm text-fog">from {list.length} customer review{list.length > 1 ? "s" : ""}</p></div></div>
          <ul className="grid gap-4 sm:grid-cols-2">{list.slice(0, 6).map((r) => (
            <li key={r.id} className="relative border border-line bg-coal p-5 transition-colors hover:border-brand"><Quote aria-hidden className="absolute right-4 top-4 size-8 text-brand/25" /><Stars n={r.rating} /><blockquote className="mt-3 text-sm leading-relaxed text-paper/90">&ldquo;{r.text}&rdquo;</blockquote><p className="mt-4 text-sm font-bold text-brand-light">{r.author}</p></li>
          ))}</ul>
        </>) : (
          <div className="leather grid h-full min-h-72 place-items-center border border-line p-8 text-center"><div><Quote aria-hidden className="mx-auto size-12 text-brand" /><h3 className="mt-3 text-3xl">Be our first review</h3><p className="mx-auto mt-2 max-w-sm text-sm text-fog">Real words from real customers will appear here. Visited SMART B? Share how it went.</p></div></div>
        )}
      </div>
      <div className="space-y-5"><ReviewForm /><div className="panel p-5"><p className="mb-3 text-sm text-fog">Prefer Google? Reviews there help new customers find us.</p><GoogleLinks /></div></div>
    </div>
  );
}
