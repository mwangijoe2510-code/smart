import { isAdmin, requireAdmin } from "@/server/auth";
import { handle, HttpError, json, readJson } from "@/server/http";
import { resource } from "@/server/resources";
import { uid } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string }> };

export const GET = handle<Ctx>(async (req, { params }) => {
  const r = resource((await params).resource);
  if (!r.public && !isAdmin(req)) throw new HttpError(401, "Please log in to the admin area.");
  return json(await r.col.list());
});

export const POST = handle<Ctx>(async (req, { params }) => {
  requireAdmin(req);
  const name = (await params).resource;
  if (name === "bookings" || name === "messages") throw new HttpError(405, "Not allowed.");
  const body = await readJson(req, 6_000_000);
  const item = { ...body, id: typeof body.id === "string" && body.id ? body.id : uid() } as { id: string };
  await resource(name).col.create(item);
  return json(item, 201);
});
