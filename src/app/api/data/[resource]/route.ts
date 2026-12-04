import { isAdmin, requireAdmin } from "@/server/auth";
import { handle, HttpError, json, readJson } from "@/server/http";
import { resource } from "@/server/resources";
import { uid } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string }> };

export const GET = handle<Ctx>(async (req, { params }) => {
  const r = resource((await params).resource);
  if (!r.public && !(await isAdmin(req))) throw new HttpError(401, "Please log in to the admin area.");
  const all = await r.col.list();
  if (r.public && !(await isAdmin(req))) {
    const hidden: Record<string, (x: Record<string, unknown>) => boolean> = { services: (x) => x.published === false, barbers: (x) => x.active === false, gallery: (x) => x.published === false, reviews: (x) => x.published !== true };
    const f = hidden[(await params).resource];
    if (f) return json(all.filter((x) => !f(x as Record<string, unknown>)));
  }
  return json(all);
});

export const POST = handle<Ctx>(async (req, { params }) => {
  await requireAdmin(req);
  const name = (await params).resource;
  if (name === "bookings" || name === "messages") throw new HttpError(405, "Not allowed.");
  const body = await readJson(req, 6_000_000);
  const item = { ...body, id: typeof body.id === "string" && body.id ? body.id : uid() } as { id: string };
  await resource(name).col.create(item);
  return json(item, 201);
});
