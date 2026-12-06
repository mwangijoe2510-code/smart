"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import type { Service } from "@/types/service";
import { cx, durationLabel, priceLabel, uid } from "@/lib/utils";
import { ImageInput, Title, Toggle, validImage } from "@/components/dashboard/shared";
import { Confirm, Empty, Field, Loading, Modal } from "@/components/ui/misc";
import { Photo } from "@/components/ui/photo";
import { useAction } from "@/components/ui/toast";

const blank = (): Service => ({ id: "", name: "", description: "", price: 0, startingPrice: false, durationMinutes: 30, image: "", published: true });

function Form({ initial, names, onClose }: { initial: Service; names: string[]; onClose: () => void }) {
  const [v, setV] = useState({ ...initial, priceText: initial.price ? String(initial.price) : "", durText: String(initial.durationMinutes) });
  const [err, setErr] = useState<Record<string, string>>({});
  const run = useAction();
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { priceText, durText, ...rest } = v;
    const price = Number(priceText), dur = Number(durText), x: Record<string, string> = {};
    if (!v.name.trim()) x.name = "Name is required."; else if (names.includes(v.name.trim().toLowerCase())) x.name = "A service with this name already exists.";
    if (!v.description.trim()) x.description = "Add a description.";
    if (!Number.isInteger(price) || price <= 0) x.price = "Enter a whole amount above 0.";
    if (!Number.isInteger(dur) || dur < 5 || dur > 480) x.duration = "Between 5 and 480 minutes.";
    if (!validImage(v.image)) x.image = "Use a link starting with http(s):// or upload a file.";
    setErr(x); if (Object.keys(x).length) return;
    const item = { ...rest, name: v.name.trim(), description: v.description.trim(), price, durationMinutes: dur };
    if (await run(() => initial.id ? serviceRepo.update(initial.id, item) : serviceRepo.create({ ...item, id: uid() }), "Service saved.")) onClose();
  }
  return (<Modal title={initial.id ? "Edit service" : "Add service"} onClose={onClose}><form noValidate onSubmit={save} className="space-y-4">
    <Field label="Name" error={err.name}><input className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
    <Field label="Category (Barbers, Ladies, Kids, Colour, Beauty, Locs, Hair care)"><input className="field" list="svc-cats" value={v.category ?? ""} onChange={(e) => setV({ ...v, category: e.target.value })} /><datalist id="svc-cats">{["Barbers", "Ladies", "Kids", "Colour", "Beauty", "Locs", "Hair care"].map((c) => <option key={c} value={c} />)}</datalist></Field>
    <Field label="Description" error={err.description}><textarea className="field" rows={3} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Price (KSh)" error={err.price}><input className="field" inputMode="numeric" value={v.priceText} onChange={(e) => setV({ ...v, priceText: e.target.value })} /></Field><Field label="Duration (minutes)" error={err.duration}><input className="field" inputMode="numeric" value={v.durText} onChange={(e) => setV({ ...v, durText: e.target.value })} /></Field></div>
    <Toggle label={'Show as a starting price ("From")'} checked={v.startingPrice} onChange={(c) => setV({ ...v, startingPrice: c })} />
    <ImageInput value={v.image} onChange={(image) => setV((x) => ({ ...x, image }))} error={err.image} />
    <Toggle label="Published on website" checked={v.published} onChange={(c) => setV({ ...v, published: c })} />
    <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={onClose}>Close</button><button className="btn btn-primary">Save service</button></div>
  </form></Modal>);
}

export default function Page() {
  const { data, loading } = useRepo(serviceRepo);
  const [edit, setEdit] = useState<Service | null>(null);
  const [del, setDel] = useState<Service | null>(null);
  const [q, setQ] = useState("");
  const run = useAction();
  if (loading) return <Loading />;
  const list = data.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <Title title="Services" text="Name, price, photo and description feed the home page Build your visit, the Services page and booking."><button className="btn btn-primary" onClick={() => setEdit(blank())}><Plus className="size-4" />Add service</button></Title>
    <input aria-label="Search services" type="search" className="field mb-4 max-w-sm" placeholder="Search services…" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="space-y-3">{!list.length ? <Empty title="No services found" /> : list.map((s, i) => (
      <article key={s.id} className="panel flex flex-wrap items-center gap-4 p-4">
        <button type="button" onClick={() => setEdit(s)} aria-label={`Change photo for ${s.name}`} className="group relative size-16 shrink-0 cursor-pointer"><Photo src={s.image} alt="" className="size-16" /><span className="absolute inset-x-0 bottom-0 bg-ink/85 py-0.5 text-center text-[10px] font-bold text-paper group-hover:bg-brand group-hover:text-paper">Change photo</span></button>
        <div className="min-w-[160px] flex-1"><p className="display text-lg">{s.name}</p><p className="text-sm"><span className="text-paper">{priceLabel(s.price, s.startingPrice)}</span> <span className="text-fog">· {durationLabel(s.durationMinutes)}</span></p></div>
        <div className="flex flex-wrap gap-2"><button className={cx("btn btn-sm", s.published ? "btn-brand" : "btn-ghost")} onClick={() => run(() => serviceRepo.update(s.id, { published: !s.published }), s.published ? "Unpublished." : "Published.")}>{s.published ? "Published · unpublish" : "Hidden · publish"}</button>{!q && <><button className="btn btn-ghost btn-sm" aria-label={`Move ${s.name} earlier`} disabled={i === 0} onClick={() => run(() => serviceRepo.move(s.id, -1), "Order updated.")}>↑</button><button className="btn btn-ghost btn-sm" aria-label={`Move ${s.name} later`} disabled={i === list.length - 1} onClick={() => run(() => serviceRepo.move(s.id, 1), "Order updated.")}>↓</button></>}<button className="btn btn-ghost btn-sm" onClick={() => setEdit(s)}><Pencil className="size-3.5" />Edit</button><button className="btn btn-danger btn-sm" onClick={() => setDel(s)}><Trash2 className="size-3.5" />Delete</button></div>
      </article>))}</div>
    {edit && <Form initial={edit} names={data.filter((s) => s.id !== edit.id).map((s) => s.name.toLowerCase())} onClose={() => setEdit(null)} />}
    {del && <Confirm title="Delete service?" message={`"${del.name}" will be removed. Existing bookings keep their record of it.`} onClose={() => setDel(null)} onConfirm={() => run(() => serviceRepo.remove(del.id), "Service deleted.")} />}
  </>);
}
