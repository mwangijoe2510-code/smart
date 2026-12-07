# SMART B HAIR CLINIC: website

Next.js, React, TypeScript, Tailwind CSS, Lucide icons. Black, white and red, matching the shop's poster.

Bookings, contact messages and new reviews are saved on the server and **emailed to the shop**. The staff area is only at `https://smart-one-indol.vercel.app/admin` (there is no link to it on the public site) and needs a password.

## 1. Settings (do this first)
Copy `.env.example` and fill it in. The important ones:

| Setting | What it does |
|---|---|
| `ADMIN_PASSWORD` | First password for `/admin`. After you log in, change it under **Admin → Settings → Change admin password**; the new one is stored (hashed) and replaces this setting. |
| `NOTIFY_EMAIL` | The shop mailbox that receives every booking and message (`bookings@smartb.com`). |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | How the site sends mail. Use the mailbox details from the domain host. |
| `RESEND_API_KEY` (+ `MAIL_FROM`) | Alternative to SMTP. |
| `CRON_SECRET` | Turns on the daily reminders. |
| `AT_USERNAME` `AT_API_KEY` | Optional SMS reminders (Africa's Talking). |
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

## Opening hours, Google, WhatsApp
- **Hours:** Mon to Fri 8:00 AM to 8:00 PM, Sat 8:00 AM to 7:00 PM, Sunday closed (change in Admin → Settings). Customers can only book inside these hours, and also inside each barber's own schedule. The site shows an "Open now / Closed" badge.
- **Google:** paste the shop's Google Business Profile link and its "write a review" link in Admin → Settings. The "Find us on Google" and "Leave a Google review" buttons appear by themselves. Get the review link in your Google Business Profile → "Get more reviews" → Share.
- **WhatsApp:** put `https://wa.me/2547XXXXXXXX` (the shop's WhatsApp number, no plus or spaces) in Settings → WhatsApp link. A floating "Chat on WhatsApp" button and the "send my booking on WhatsApp" option then appear.

## Customer cancel or reschedule
Every receipt email (and the confirmation screen) has a private "Change or cancel my booking" link. Customers can move the booking to another free time with the same barber, or cancel it, up to **2 hours** before the appointment (`CHANGE_CUTOFF_MINUTES` in `src/server/manage.ts`). The shop is emailed each time. A moved booking goes back to Pending for the shop to confirm.

## Reminders
Every day at 5:00 PM (Nairobi) Vercel runs `/api/cron/reminders` (see `vercel.json`) and reminds everyone booked for **tomorrow**.
1. Add `CRON_SECRET` (any long random text) in Vercel. Without it the daily job is off.
2. Email reminders go to customers who gave an email. No extra setup.
3. SMS reminders: open an Africa's Talking account, then add `AT_USERNAME` and `AT_API_KEY` (and optionally `AT_SENDER_ID`). SMS costs a few shillings each, billed by them.
4. WhatsApp: automatic WhatsApp needs Meta's paid Business API, so instead Admin → Appointments has a **WhatsApp reminder** button that opens a ready message.
5. Admin → Settings → Reminders shows what is on and has a "Send tomorrow's reminders now" button. On Vercel's free plan the daily job may run up to an hour after the set time.

## Cookie notice and privacy page
A cookie banner (Accept all / Essential only) shows on a visitor's first visit. The choice is remembered in their browser, and "Cookie settings" in the footer reopens it. The site currently uses no advertising or analytics cookies, so both choices behave the same today; if you add Google Analytics or a Meta pixel later, load it only when `readConsent()` (`src/lib/consent.ts`) returns `"accepted"`. The `/privacy` page explains what is collected and why. **It is a plain-language template, not legal advice. Have the owner (or a lawyer) read it and correct it before launch**, especially the retention and service-provider wording.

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

## Opening hours, Google, WhatsApp
- **Hours:** Mon to Fri 8:00 AM to 8:00 PM, Sat 8:00 AM to 7:00 PM, Sunday closed (change in Admin → Settings). Customers can only book inside these hours, and also inside each barber's own schedule. The site shows an "Open now / Closed" badge.
- **Google:** paste the shop's Google Business Profile link and its "write a review" link in Admin → Settings. The "Find us on Google" and "Leave a Google review" buttons appear by themselves. Get the review link in your Google Business Profile → "Get more reviews" → Share.
- **WhatsApp:** put `https://wa.me/2547XXXXXXXX` (the shop's WhatsApp number, no plus or spaces) in Settings → WhatsApp link. A floating "Chat on WhatsApp" button and the "send my booking on WhatsApp" option then appear.

## Customer cancel or reschedule
Every receipt email (and the confirmation screen) has a private "Change or cancel my booking" link. Customers can move the booking to another free time with the same barber, or cancel it, up to **2 hours** before the appointment (`CHANGE_CUTOFF_MINUTES` in `src/server/manage.ts`). The shop is emailed each time. A moved booking goes back to Pending for the shop to confirm.

## Reminders
Every day at 5:00 PM (Nairobi) Vercel runs `/api/cron/reminders` (see `vercel.json`) and reminds everyone booked for **tomorrow**.
1. Add `CRON_SECRET` (any long random text) in Vercel. Without it the daily job is off.
2. Email reminders go to customers who gave an email. No extra setup.
3. SMS reminders: open an Africa's Talking account, then add `AT_USERNAME` and `AT_API_KEY` (and optionally `AT_SENDER_ID`). SMS costs a few shillings each, billed by them.
4. WhatsApp: automatic WhatsApp needs Meta's paid Business API, so instead Admin → Appointments has a **WhatsApp reminder** button that opens a ready message.
5. Admin → Settings → Reminders shows what is on and has a "Send tomorrow's reminders now" button. On Vercel's free plan the daily job may run up to an hour after the set time.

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

## v11 changes
- Poster-style typography: heavy Montserrat caps for headings (Anton removed).
- One red everywhere (`#d50000`, same as the Book Appointment button). Small text is white with red accents so it stays readable.
- Hero sign is a bold solid SMART B (part of the picture, no bulbs).
- Services now come from the shop's price list (23 items, with categories). **Durations are estimates**: edit prices, durations and categories in Admin > Services. On a site that already has saved services, the old list stays until you delete/edit them in Admin > Services (new sites seed the new list).
- Four new interior photos in `public/images/room-*.jpg` and the gallery.

## v12 changes
- Mobile hero shows the whole picture, so the scissors are no longer cut off. Heading sizes tuned for 320 to 430px phones.
- "Our story" now uses the red chair photo.
- New "Step inside" interior gallery (home and About) from the supplied photos, with tap-to-enlarge.
- Fixed a local-dev data race that could drop a seeded service on first load.

## v13
- Home "Build your visit" opens on Barbers (All is one tap away) so the page is shorter; barber-card prices no longer wrap.

## v14
- Barbers seeded as Smart B and Salim (plus one placeholder). Profile text is still marked sample. Edit in Admin > Barbers. Existing sites keep their saved barbers until edited.

## v15: demo data
- A new site starts with demo bookings, reviews and messages. Admin > Dashboard > Demo data has Load/Reload and Delete buttons. Only records whose id starts with `demo-` are touched. Existing sites: press Load demo data once. Delete before going live.

## v16
- Reports now has 5 reports with line, pie/donut, stacked-column and heat-map charts (Revenue trend, Services mix, Barbers, Busy times, Customers & status), KPI row, table view and CSV export.
- "What customers say" redesigned: rating summary with breakdown bars, featured review, review cards with initials and dates.
