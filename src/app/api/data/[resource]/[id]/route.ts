import { requireAdmin } from "@/server/auth";
import { handle, HttpError, json, readJson } from "@/server/http";
import { validShopHours } from "@/lib/shop-hours";
import { resource } from "@/server/resources";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string; id: string }> };

export const PATCH = handle<Ctx>(async (req, { params }) => {
  await requireAdmin(req);
  const { resource: name, id } = await params;
  if (name === "bookings") throw new HttpError(405, "Use the status action.");
  const body = await readJson(req, 6_000_000);
  if (body.__move === 1 || body.__move === -1) { await resource(name).col.move(id, body.__move); return json({ ok: true }); }
  if (name === "settings" && "shopHours" in body && !validShopHours(body.shopHours)) throw new HttpError(400, "Opening hours are not valid.");
  return json(await resource(name).col.update(id, body));
});

export const DELETE = handle<Ctx>(async (req, { params }) => {
  await requireAdmin(req);
  const { resource: name, id } = await params;
  if (name === "bookings") throw new HttpError(405, "Cancel the booking instead of deleting it.");
  await resource(name).col.remove(id);
  return json({ ok: true });
});
