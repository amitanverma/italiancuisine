# Vai Avanti

Website for **Vai Avanti**, a fine Italian dining restaurant located on Marine Drive in South Mumbai (SoBo), designed for hosting on GitHub and Cloudflare Pages with an optional serverless reservation endpoint.

## Project Structure

- `index.html` — Main restaurant flow website featuring an editorial Split Hero, About Us coastal collage, interactive Meet Our Chefs spotlight, 5-Course Coastal Tasting Menu, Signature Dishes with dish shortlist/pre-order, 28-item searchable & filterable Menu (`₹`), and Visit Us with custom Marine Drive SVG map
- `reserve.html` — Dedicated reservation subpage featuring the two-wing curved SVG floor plan + Private Dining Alcove (up to 14 guests), one-page PDF confirmation pass, and slide-in Manage Booking (`VA-2026-XXXX`) drawer
- `styles.css` — Cotton-paper SVG grain texture, radial lighting, alternating `#5D1212` burgundy / `#F9F1DE` cream / `#9C2020` crimson bands, sliding tab gliders, and `Great Vibes` / `Cormorant Garamond` / `Plus Jakarta Sans` typography
- `script.js` — Multi-layer client persistence (`localStorage` + `IndexedDB` + cookie fallback) synced with `/api/reserve`, hover ambiance tooltips, one-page PDF confirmation generator, evening pre-order shortlist, live menu search & dietary filtering, scroll parallax, and photo lightbox
- `functions/api/reserve.js` — Cloudflare Pages Function (`GET` / `POST` / `DELETE /api/reserve`) supporting Cloudflare KV/D1 persistence and optional Resend email delivery
- `Images/` — 6 restaurant, chef, Marine Drive, and signature dish photographs

## Optional Configuration

### 1. Persistent Shared Bookings Across All Browsers & Devices (Cloudflare KV or D1)
By default, reservations persist in the visitor's browser via `localStorage`, `IndexedDB`, and a first-party cookie fallback. To make reservations globally persistent across every browser, device, and incognito session:

1. In the Cloudflare dashboard, create a **Workers KV** namespace (e.g., `vai-avanti-reservations`) or a **D1 Database**.
2. Go to your Cloudflare Pages project → **Settings** → **Functions** → **Bindings** and bind:
   - **KV namespace:** Variable name `RESERVATIONS_KV` *(recommended, zero schema setup)*, **or**
   - **D1 database:** Variable name `DB` *(table `reservations` is auto-created on first request)*
3. Redeploy. `GET`/`POST`/`DELETE /api/reserve` will immediately store and look up bookings server-side.

### 2. Live Reservation Email Notifications (Cloudflare Pages)
In your Cloudflare Pages project (**Settings → Environment variables**), optionally configure:
- `RESEND_API_KEY` — Resend API key
- `RESERVE_TO_EMAIL` — Restaurant concierge inbox receiving booking alerts
- `RESERVE_FROM_EMAIL` — Verified sender address (defaults to `onboarding@resend.dev`)

When these variables are not set (or on plain static hosting), the booking form gracefully falls back to local confirmation, one-page PDF download, and a `mailto:` concierge link.

### 3. Deploying to Cloudflare Pages (Free Tier)

1. Push this repository to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and use these settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (root)
4. Deploy. Cloudflare Pages will serve `index.html` and automatically bind `/api/reserve` from `functions/api/reserve.js`.
