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
        <div role="radiogroup" aria-label="Star rating" className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={v.rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setV({ ...v, rating: n })} className="cursor-pointer rounded p-1 transition-transform hover:scale-110"><Star className={cx("size-8", n <= v.rating ? "fill-brand text-paper" : "text-steel")} /></button>)}</div></fieldset>
      <Field label="Your name"><input className="field" autoComplete="name" maxLength={60} value={v.author} onChange={(e) => setV({ ...v, author: e.target.value })} /></Field>
      <Field label="Your review"><textarea className="field" rows={4} maxLength={600} value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} /></Field>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-0 opacity-0" name="website" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
      {err && <p role="alert" className="text-sm text-red-300">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send review"}</button>
      <p className="text-xs text-fog">Reviews are checked by the shop before they are shown.</p>
    </form>
  );
}

const initials = (n: string) => n.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "S";
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

export function Reviews() {
  const { data, loading } = useRepo(reviewRepo);
  const [all, setAll] = useState(false);
  const list = data.filter((r) => r.published).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (loading) return <Loading />;
  const avg = list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0;
  const featured = list.find((r) => r.rating === 5 && r.text.length > 40) ?? list[0];
  const rest = list.filter((r) => r !== featured), shown = all ? rest : rest.slice(0, 4);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_.8fr]">
      <div className="space-y-5">
        {list.length ? (<>
          <div className="grid gap-6 border border-line bg-coal p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8 sm:p-6">
            <div className="text-center sm:text-left"><p className="display text-6xl leading-none text-brand">{avg.toFixed(1)}</p><div className="mt-2 flex justify-center sm:justify-start"><Stars n={Math.round(avg)} /></div><p className="mt-2 text-sm text-fog">{list.length} customer review{list.length > 1 ? "s" : ""}</p></div>
            <ul aria-label="Rating breakdown" className="space-y-1.5">{[5, 4, 3, 2, 1].map((n) => { const c = list.filter((r) => r.rating === n).length; return <li key={n} className="grid grid-cols-[2.2rem_1fr_1.6rem] items-center gap-3 text-xs"><span className="flex items-center gap-1 font-bold">{n}<Star className="size-3 fill-brand text-brand" aria-hidden /></span><span className="h-2 overflow-hidden bg-line"><span className="block h-full bg-brand" style={{ width: `${(c / list.length) * 100}%` }} /></span><span className="text-right text-fog">{c}</span></li>; })}</ul>
          </div>
          {featured && <figure className="relative overflow-hidden border border-brand bg-gradient-to-br from-brand/20 via-coal to-coal p-6 sm:p-8">
            <Quote aria-hidden className="absolute -right-2 -top-2 size-24 rotate-180 text-brand/20" />
            <Stars n={featured.rating} /><blockquote className="mt-4 text-xl font-extrabold leading-snug sm:text-2xl">&ldquo;{featured.text}&rdquo;</blockquote>
            <figcaption className="mt-5 flex items-center gap-3"><span aria-hidden className="grid size-10 place-items-center rounded-full bg-brand text-sm font-extrabold text-paper">{initials(featured.author)}</span><span><span className="block font-bold">{featured.author}</span><span className="text-xs text-fog">{when(featured.createdAt)}</span></span></figcaption>
          </figure>}
          <ul className="grid gap-4 sm:grid-cols-2">{shown.map((r) => (
            <li key={r.id} className="flex flex-col border border-line bg-coal p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand">
              <Stars n={r.rating} /><blockquote className="mt-3 flex-1 text-sm leading-relaxed text-paper/90">&ldquo;{r.text}&rdquo;</blockquote>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-4"><span aria-hidden className="grid size-9 place-items-center rounded-full border border-brand text-xs font-extrabold">{initials(r.author)}</span><span><span className="block text-sm font-bold">{r.author}</span><span className="text-xs text-fog">{when(r.createdAt)}</span></span></div>
            </li>))}</ul>
          {rest.length > 4 && <button type="button" onClick={() => setAll(!all)} className="btn btn-ghost w-full sm:w-auto">{all ? "Show fewer reviews" : `Show all ${list.length} reviews`}</button>}
        </>) : (
          <div className="leather grid h-full min-h-72 place-items-center border border-line p-8 text-center"><div><Quote aria-hidden className="mx-auto size-12 text-brand" /><h3 className="mt-3 text-3xl">Be our first review</h3><p className="mx-auto mt-2 max-w-sm text-sm text-fog">Real words from real customers will appear here. Visited SMART B? Share how it went.</p></div></div>
        )}
      </div>
      <div className="space-y-5 lg:sticky lg:top-24"><ReviewForm /><div className="panel p-5"><p className="mb-3 text-sm text-fog">Prefer Google? Reviews there help new customers find us.</p><GoogleLinks /></div></div>
    </div>
  );
}
