# SMART B HAIR CLINIC: website

Next.js, React, TypeScript, Tailwind CSS, Lucide icons. Black, white and red, matching the shop's poster.

Bookings, contact messages and new reviews are saved on the server and **emailed to the shop**. The staff area is only at `https://smart-one-indol.vercel.app/admin` (there is no link to it on the public site) and needs a password.

## 1. Settings (do this first)
Copy `.env.example` and fill it in. The important ones:

| Setting | What it does |
|---|---|
| `ADMIN_PASSWORD` | First password for `/admin`. After you log in, change it under **Admin → Settings → Change admin password**; the new one is stored (hashed) and replaces this setting. |
| `NOTIFY_EMAIL` | The shop mailbox that receives every booking and message (at smartbhairclinic.co.ke). |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | How the site sends mail. Use the mailbox details from the domain host. |
| `RESEND_API_KEY` (+ `MAIL_FROM`) | Alternative to SMTP. |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | The database on Vercel. |

After logging in: **Admin → Settings → Email alerts** shows whether email is working and has a **Send a test email** button. Do this before launch.

## 2. Run
Node.js 20.9 or newer.

    npm install
    npm run dev                 # http://localhost:3000
    npm run build && npm start

Without database settings, data is kept in `.data/db.json` (fine on your own computer or a VPS; back it up). Visitors share it, so admin edits are seen by everyone.

## 3. Put it on Vercel
1. Push this folder to GitHub and import it at vercel.com.
2. In the project: **Storage → Marketplace → Upstash Redis**, connect it. This adds the database settings.
3. Add `ADMIN_PASSWORD`, `NOTIFY_EMAIL`, the mail settings and `NEXT_PUBLIC_SITE_URL` under **Settings → Environment Variables**, then redeploy.
4. Log in at `/admin`, open Settings, press **Send a test email**.

(Vercel's disk is temporary, so the Redis database is required there. The site says "not connected" instead of losing bookings if it is missing.)

## Reviews and story
- **What customers say:** visitors send a review from the home page. It stays hidden and you get an email; publish it in **Admin → Reviews**. No pretend reviews are shipped.
- **Our story:** edit the text in **Admin → Settings → Our story**. The starting text is general wording, not facts about the owner. Replace it with the real story.

## Security
Strict security headers (CSP, HSTS, no framing), signed HttpOnly admin cookie, hashed password, rate limits, same-site checks, public lists hide unpublished items, and bookings/messages are only readable after login. `/admin` and `/api` are excluded from search engines.

## How booking works
1. The customer picks services, barber, date and time. Only taken times are visible to the public, no personal details.
2. On submit the server re-checks the slot under a lock, so two people can never take the same time.
3. The booking is saved, then the shop is emailed (reply-to is the customer, with a calendar file attached). If the customer gave an email they get a receipt that says it is **not confirmed yet**.
4. In Admin → Appointments press **Confirm** (or Cancel). The customer is emailed if they gave an address.
5. If email fails the booking is still saved, and Admin shows a warning banner.

## Replace before launch
- [ ] Barbers: names, photos, working days and hours (Admin → Barbers). The starting schedules are **placeholders**, and customers can book into them.
- [ ] Phone, email, opening hours, social links (Admin → Settings). Starting data is in `src/data/demo-settings.ts`.
- [ ] Service durations and descriptions (Admin → Services). Durations are estimates.
- [ ] Photos: the demo photos are linked from Unsplash and were not visually checked. Replace with the shop's own (Admin → Gallery).
- [ ] Reviews: delete the placeholders and add only genuine ones.
- [ ] Confirm you may use the shop interior picture (`public/images/shop-*.jpg`).
- [ ] About page story, mission and vision wording: confirm with the owner.

## Security notes
- Admin login is a single shared password, signed cookie (8 hours), rate-limited. Use a long password. For several staff with separate logins, add a proper auth service.
- Public forms have a hidden-field trap, size limits, same-site checks and basic rate limiting per server. For heavy abuse protection use the host's firewall.
- Admin photo uploads are shrunk in the browser and stored in the database as text. For many large photos, move to image storage.

## Structure
    src/app/api    server routes (bookings, contact, availability, admin, data)
    src/server     storage, email, login, rules
    src/services   browser-side client for those routes
    src/app        pages ((site) = public, admin = dashboard)
    src/components UI by feature
    src/data       starting content and photo links
    src/lib        availability, time (Africa/Nairobi), validation

Developer credit: `src/components/layout/developer-credit.tsx`.
