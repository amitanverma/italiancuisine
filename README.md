# Vai Avanti

Static website for **Vai Avanti**, a fine Italian dining restaurant located on Marine Drive in South Mumbai (SoBo), designed for hosting with GitHub and Cloudflare Pages (free tier) with no backend.

## Project Structure

- `index.html` — Web-native single-page restaurant site featuring an editorial Split Hero, About Us coastal collage, interactive Meet Our Chefs spotlight, Signature Dishes tasting showcase, filterable complete Menu (INR `₹`), Visit Us section, and a Reserve a Table modal with a minimalistic restaurant floor plan
- `styles.css` — Styling derived from `Core Elements of a Brand Strategy.pdf` using alternating `#5D1212` burgundy, `#F9F1DE` cream, and `#9C2020` crimson bands with `Great Vibes`, `Cormorant Garamond`, and `Plus Jakarta Sans` typography
- `script.js` — Interactive table floor-plan booking flow, chef spotlight switcher, combined course + dietary menu filtering, scroll-spy navigation, scroll-reveal transitions, mobile navigation, and photo lightbox
- `Images/` — 6 restaurant, chef, Marine Drive, and signature dish photographs

## Deploying to Cloudflare Pages (Free Tier)

1. Push this repository to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and use these settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (root)
4. Deploy. Cloudflare Pages will serve `index.html` directly.
