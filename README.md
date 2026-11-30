# Vai Avanti

Static website for the **Vai Avanti** Italian restaurant, designed for hosting with GitHub and Cloudflare Pages (free tier) with no backend.

## Project Structure

- `index.html` — Main single-page website in English
- `styles.css` — Styling with `#F4F3EE` background and light red-to-yellow accents
- `script.js` — Client-side menu category tabs and mobile navigation
- `Images/` — Folder reserved for future restaurant photographs (currently empty apart from `.gitkeep`)

## Adding Photographs Later

1. Place your photograph files (e.g., `.jpg`, `.webp`, `.png`) inside the `Images/` directory.
2. Replace the `.photo-placeholder` blocks in `index.html` with `<img src="Images/your-photo.jpg" alt="...">` elements.

## Deploying to Cloudflare Pages (Free Tier)

1. Push this repository to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and use these settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (root)
4. Deploy. Cloudflare Pages will serve `index.html` directly.
