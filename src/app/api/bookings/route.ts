import { assignBarber } from "@/lib/availability";
import { validateCustomer } from "@/lib/validation";
import { uid } from "@/lib/utils";
import { bookingsCol, barbersCol, getSettings, servicesCol } from "@/server/data";
import { randomBytes } from "node:crypto";
import { bookingIcs, manageLink, bookingToCustomer, bookingToShop } from "@/server/emails";
import { baseUrl, clientIp, handle, HttpError, json, rateLimit, readJson, sameOrigin, str } from "@/server/http";
import { mailConfig, sendMail } from "@/server/mail";
import type { Booking } from "@/types/booking";

export const dynamic = "force-dynamic";
const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const POST = handle(async (req) => {
  sameOrigin(req);
  rateLimit(`book:${clientIp(req)}`, 8, 10 * 60_000);
  const b = await readJson(req, 20_000);
  if (str(b.website, 100)) return json({ ok: true }, 201); // honeypot: silently drop bots
  const serviceIds = Array.isArray(b.serviceIds) ? [...new Set(b.serviceIds.filter((x): x is string => typeof x === "string"))].slice(0, 12) : [];
  const c = (b.customer ?? {}) as Record<string, unknown>;
  const customer = { name: str(c.name, 80), phone: str(c.phone, 30), email: str(c.email, 120), notes: str(c.notes, 500) };
  const barberChoice = str(b.barberId, 80), date = str(b.date, 10), time = str(b.time, 5);
  if (!serviceIds.length || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !barberChoice) throw new HttpError(400, "Please complete every step of the booking.");
  if (Object.keys(validateCustomer(customer)).length) throw new HttpError(400, "Please check your name, phone and email.");

  const booking = await bookingsCol.tx(async (tx) => {
    const [services, barbers, existing] = await Promise.all([servicesCol.list(), barbersCol.list(), tx.list()]);
    const chosen = services.filter((s) => s.published && serviceIds.includes(s.id));
    if (chosen.length !== serviceIds.length) throw new HttpError(409, "A selected service is no longer available. Please review your services.");
    const duration = chosen.reduce((n, s) => n + s.durationMinutes, 0);
    const barber = assignBarber(barberChoice, barbers, serviceIds, date, time, duration, existing, (await getSettings()).shopHours);
    if (!barber) throw new HttpError(409, "That time was just taken. Please pick another slot.");
    let reference = "";
    do reference = "SB-" + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join(""); while (existing.some((x) => x.reference === reference));
    const bk: Booking = {
      id: uid(), reference, barberId: barber.id, barberName: barber.name, requestedAny: barberChoice === "any",
      lines: chosen.map((s) => ({ serviceId: s.id, name: s.name, price: s.price, startingPrice: s.startingPrice, durationMinutes: s.durationMinutes })),
      date, time, durationMinutes: duration, total: chosen.reduce((n, s) => n + s.price, 0), customer, status: "pending", manageToken: randomBytes(18).toString("base64url"),
      createdAt: new Date().toISOString(), isDemoSeed: false, shopNotified: false,
    };
    await tx.create(bk);
    return bk;
  });

  // The booking is already saved. Email problems must never lose it.
  const settings = await getSettings(), cfg = mailConfig();
  const adminUrl = `${baseUrl(req)}/admin/appointments`;
  const shop = bookingToShop(booking, adminUrl);
  const r = await sendMail({ to: [...cfg.to], subject: shop.subject, text: shop.text, html: shop.html, ics: bookingIcs(booking), replyTo: customer.email || undefined });
  if (r.sent) await bookingsCol.update(booking.id, { shopNotified: true });
  if (r.sent && customer.email) { const m = bookingToCustomer(booking, settings, manageLink(baseUrl(req), booking)); await sendMail({ to: [customer.email], ...m }); }
  return json({ booking: { ...booking, shopNotified: r.sent } }, 201);
});
