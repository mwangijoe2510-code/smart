import { uid } from "@/lib/utils";
import { getSettings, reviewsCol } from "@/server/data";
import { clientIp, handle, HttpError, json, rateLimit, readJson, sameOrigin, str } from "@/server/http";
import { mailConfig, sendMail } from "@/server/mail";

export const dynamic = "force-dynamic";
/** Customers can submit a review. It stays hidden until the shop approves it in Admin → Reviews. */
export const POST = handle(async (req) => {
  sameOrigin(req);
  rateLimit(`review:${clientIp(req)}`, 3, 60 * 60_000);
  const b = await readJson(req, 10_000);
  if (str(b.website, 100)) return json({ ok: true }, 201);
  const author = str(b.author, 60), text = str(b.text, 600), rating = Math.round(Number(b.rating));
  if (author.length < 2) throw new HttpError(400, "Enter your name.");
  if (text.length < 10) throw new HttpError(400, "Please write a little more (at least 10 characters).");
  if (!(rating >= 1 && rating <= 5)) throw new HttpError(400, "Choose a star rating.");
  await reviewsCol.create({ id: uid(), author, text, rating, published: false, isDemo: false, createdAt: new Date().toISOString().slice(0, 10) });
  const cfg = mailConfig(), s = await getSettings();
  if (cfg.ready) await sendMail({ to: [...cfg.to], subject: `New review to approve from ${author}`, text: `${author} left a ${rating}-star review on the ${s.businessName} website:\n\n${text}\n\nIt is hidden until you approve it: ${process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin}/admin/reviews` });
  return json({ ok: true }, 201);
});
