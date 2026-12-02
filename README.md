# SMART B HAIR CLINIC: website (frontend phase)

Next.js, React, TypeScript, Tailwind CSS, Lucide icons.

## Run
Needs Node.js 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

Admin prototype: `/admin` (no login, **not secure**).

## Put it online for the client to preview
Push this folder to a GitHub repository, then import it at vercel.com. No environment variables are needed.

## Important limits of this phase
- Bookings, messages and admin edits live in **one browser's localStorage**. A customer's booking never reaches the shop or another device.
- Admin edits (prices, photos, settings) are therefore **not seen by other visitors**. To change what everyone sees, edit `src/data/*` and redeploy, until a backend is added.
- Do not advertise it as live booking, and protect or remove `/admin` before a public launch.

## Replace before launch
- [ ] Phone, email, opening hours, social links: `src/data/demo-settings.ts`
- [ ] Real barbers, schedules and photos: `src/data/demo-barbers.ts` (set `isSample: false`)
- [ ] Confirm service durations and descriptions: `src/data/demo-services.ts` (durations are estimates)
- [ ] Photos: `src/data/images.ts`. The demo photos are linked from Unsplash and were chosen by their written descriptions, **not visually checked**. Review each one; use the shop's own photos (put them in `public/` and use `/file.jpg`, adding relative paths to `validImage` if edited in admin).
- [ ] Reviews: delete placeholders; publish only genuine ones
- [ ] Owner's story on the About page; check the mission and vision wording with the owner (drafts)
- [ ] "Why choose us" wording; confirm the map pin
- [ ] Remove demo notices only once real booking works

## Developer credit
`src/components/layout/developer-credit.tsx`: a small "Crafted by NOX" pill in the footer bar (logo: `public/nox-logo.png`).

## WhatsApp booking requests (works without a backend)
Put `https://wa.me/2547XXXXXXXX` (the shop's number) in `whatsapp` in `src/data/demo-settings.ts` and redeploy. The confirmation screen then offers a prefilled WhatsApp message that the customer sends. It is a request: the shop must confirm it, and website availability does not know about it. Browsers with saved demo data need "Reset demo data" to pick up the change. Then update the demo notices and FAQ to match.

## Link previews
Shared links show `public/images/share.jpg`. On a custom domain set `NEXT_PUBLIC_SITE_URL`.

## Brand (`src/app/globals.css`)
Black #0A0A0A, white #F7F5F0, gold #D6AD55.

- Logo and favicons: `public/logo.png`, `src/app/icon.png`, `apple-icon.png`, `favicon.ico`.
- Hero: `public/images/hero-shop.jpg` is the supplied shop-design picture with its sign replaced by SMART B. Bulb positions are in `src/data/sign-bulbs.json`; they only match this picture.
- `public/images/shop-*.jpg` are crops of the same picture. **Confirm you have the right to use it** (owner, designer or stock licence). It shows a design, so do not present it as a photo of the actual shop unless it is.

## Structure
    src/app        pages ((site) = public, admin = dashboard)
    src/components UI by feature
    src/data       demo data and photo links
    src/types      data models
    src/services   data access and business rules
    src/lib        storage, availability, time (Africa/Nairobi), validation

## Adding Supabase later
1. Screens read and write through the `Repository` interface (`src/services/repository.ts`). Write a Supabase version and swap it in the `*-service.ts` files. `use-repo.ts` also reads `settingsRepo`.
2. `createBooking` re-checks availability in the browser. Move this to a database function with an overlap constraint so two people cannot take one slot.
3. Add Supabase Auth, roles and row-level security before storing real customer data. Public visitors must not be able to list bookings.
4. Public pages currently load data in the browser. With a database, they can fetch on the server.
5. Move image uploads to storage. Add payments and WhatsApp/email notifications through server routes.
