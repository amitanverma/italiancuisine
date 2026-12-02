# Vai Avanti

Static website for **Vai Avanti**, a fine Italian dining restaurant located on Marine Drive in South Mumbai (SoBo), designed for hosting with GitHub and Cloudflare Pages (free tier) with no backend.

## Project Structure

- `index.html` — Single-page website featuring Hero, About Us, Meet Our Chefs, Signature Dishes, full tabbed Menu, and Visit Us sections
- `styles.css` — Styling derived from `Core Elements of a Brand Strategy.pdf` using warm cream (`#F9F1DE`), crimson (`#9C2020`), and deep burgundy (`#5D1212` / `#611A1A`) with `Great Vibes`, `Cormorant Garamond`, and `Plus Jakarta Sans` typography
- `script.js` — Client-side menu category tabs, mobile navigation toggle, and accessible photograph lightbox
- `Images/` — 6 restaurant, chef, Marine Drive, and signature dish photographs

## Deploying to Cloudflare Pages (Free Tier)

1. Push this repository to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and use these settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (root)
4. Deploy. Cloudflare Pages will serve `index.html` directly.
