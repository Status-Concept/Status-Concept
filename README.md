# STATVS — Status Concept

Marketing and catalogue site for STATVS (Status Concept), a luxury
outdoor-furniture retailer with two showrooms in the Algarve. Single-page React
app backed by Supabase (auth, favourites, profiles). No online
checkout by design — the goal is showroom visits and proposal requests.

## Quick start

```bash
npm install
cp .env.example .env          # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

## Scripts

| Command | Does |
|---------|------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest suite |
| `npm run check` | lint + test |

## Architecture

- **Stack:** Vite 8, React 19, react-router-dom 7 (`BrowserRouter` — URLs are
  `/en/...`), Supabase. No TypeScript.
- **Routing & i18n:** `src/App.jsx` renders every route three times via
  `routesFor('')` / `('/en')` / `('/pt')`. Language comes from the URL prefix.
  Translation is a DOM layer (`src/components/TranslationLayer.jsx`) that swaps
  text nodes by **exact string match** against a `pt` dictionary — so every
  visible EN string needs a `pt` key, and raw catalogue data is marked
  `data-no-translate`. Internal links use `src/components/LocalizedLink.jsx`.
- **Layout of `src/`:** `pages/` (route components), `components/`, `context/`
  (auth, toast), `data/` (**generated** product data + `showrooms.js`),
  `lib/supabase.js` (lazy `getSupabase()` accessor), `utils/`, `index.css`
  (split into `src/styles/tokens|layout|base|components.css`).
- **Images:** catalogue images live in `public/product-images/**` with generated
  `-w400`/`-w800` variants (`node scripts/generate-image-variants.mjs`); grids
  use `productSrcSet()`. Full-res is kept for the lightbox.

## Database

`supabase-schema.sql` is the source of truth for tables, RLS and policies —
apply it in the Supabase SQL editor (or via the Supabase CLI/MCP). Tables:
`products`, `profiles`, `favorites`, `enquiries` (no longer used: enquiries go
by email), `subscribers` (newsletter, insert-only). Contact-info is also mirrored
in `index.html`'s JSON-LD.

## Deployment

`npm run build` emits a static `dist/`, including directory entry pages for
public routes and catalogue products via `scripts/build-route-pages.mjs`.
These let GitHub Pages serve direct clean links and refreshes without rewrites.
Keep its static route list aligned with `routesFor` in `src/App.jsx`.
Previously shared `/#/en/...` links are migrated in place before React mounts.
`404.html` loads the app's not-found page; assets use root-relative URLs.

The contact form opens the visitor's own email program until `enquiryEmail` in
`src/config/sitePhase.js` is on. It then sends through a small Cloudflare Worker,
which is set up and deployed on its own: see `workers/enquiry/README.md`.

## Working in this repo

See `CLAUDE.md` for the conventions agents/contributors must follow (links,
i18n contract, Supabase accessor, generated data, image variants). Planning and
research artefacts live in `docs/archive/` and are historical, not
authoritative; active improvement plans are in `plans/`.
