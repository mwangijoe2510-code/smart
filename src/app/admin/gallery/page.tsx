"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useRepo } from "@/hooks/use-repo";
import { galleryRepo } from "@/services/content-service";
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryImage } from "@/types/content";
import { uid } from "@/lib/utils";
import { ImageInput, Title, Toggle, validImage } from "@/components/dashboard/shared";
import { Confirm, Empty, Field, Loading, Modal } from "@/components/ui/misc";
import { Photo } from "@/components/ui/photo";
import { useAction } from "@/components/ui/toast";

function Form({ initial, onClose }: { initial: GalleryImage; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<Record<string, string>>({});
  const run = useAction();
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!v.title.trim()) x.title = "Add a title.";
    if (!v.image || !validImage(v.image)) x.image = "Add an http(s) link or upload a photo.";
    setErr(x); if (Object.keys(x).length) return;
    if (await run(() => initial.id ? galleryRepo.update(initial.id, v) : galleryRepo.create({ ...v, id: uid() }), "Image saved.")) onClose();
  }
  return (<Modal title={initial.id ? "Edit image" : "Add image"} onClose={onClose}><form noValidate onSubmit={save} className="space-y-4"><ImageInput value={v.image} onChange={(image) => setV((x) => ({ ...x, image }))} error={err.image} /><Field label="Title" error={err.title}><input className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field><Field label="Category"><select className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as GalleryCategory })}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field><Toggle label="Published" checked={v.published} onChange={(published) => setV({ ...v, published })} /><div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={onClose}>Close</button><button className="btn btn-primary">Save image</button></div></form></Modal>);
}
export default function Page() {
  const { data, loading } = useRepo(galleryRepo);
  const [edit, setEdit] = useState<GalleryImage | null>(null); const [del, setDel] = useState<GalleryImage | null>(null); const [cat, setCat] = useState("");
  const run = useAction();
  if (loading) return <Loading />;
  const list = data.filter((g) => !cat || g.category === cat);
  return (<>
    <Title title="Gallery" text="Replace the demo photos with the shop's own work."><button className="btn btn-primary" onClick={() => setEdit({ id: "", title: "", image: "", category: "Haircuts", published: true })}><Plus className="size-4" />Add image</button></Title>
    <select aria-label="Filter by category" className="field mb-4 max-w-xs" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
    {!list.length ? <Empty title="No images" /> : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map((g) => <li key={g.id} className="panel"><Photo src={g.image} alt={g.title} className="aspect-[4/3]" /><div className="p-3"><p className="truncate font-bold">{g.title}</p><p className="text-xs text-fog">{g.category} · <span className={g.published ? "text-brand-light" : "text-brand-light"}>{g.published ? "Published" : "Hidden"}</span></p><div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-ghost btn-sm" onClick={() => run(() => galleryRepo.update(g.id, { published: !g.published }), "Status updated.")}>{g.published ? "Unpublish" : "Publish"}</button><button className="btn btn-ghost btn-sm" onClick={() => setEdit(g)}>Edit</button><button className="btn btn-danger btn-sm" onClick={() => setDel(g)}>Delete</button></div></div></li>)}</ul>}
    {edit && <Form initial={edit} onClose={() => setEdit(null)} />}
    {del && <Confirm title="Delete image?" message={`"${del.title}" will be removed from the gallery.`} onClose={() => setDel(null)} onConfirm={() => run(() => galleryRepo.remove(del.id), "Image deleted.")} />}
  </>);
}
