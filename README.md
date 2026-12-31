# STATVS — Status Concept

Marketing and catalogue site for STATVS (Status Concept), a luxury
outdoor-furniture retailer with two showrooms in Algarve. Single-page React
app, published as static pages. No online checkout by design — the goal is
showroom visits and proposal requests.

## Quick start

Node 24 (the version of the published build, in `.github/workflows/`).

```bash
npm ci
npm run dev
```

No keys are needed. `.env.example` lists the two of the database, which only customer
accounts use, and those are switched off.

## Scripts

| Command | Does |
|---------|------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest suite |
| `npm run check` | lint + test |
| `npm run check:production-leaks` | No internal data in `dist/` (needs a build) |
| `npm run check:dist-size` | `dist/` stays under its limit (needs a build) |
| `npm run check:browser` | Opens the built pages in Chrome and fails on errors (needs a build) |

## Switches

`src/config/sitePhase.js` says what the site shows: the development screen, the enquiry
email, customer accounts, the photo archive. Each switch explains what changes with it.

## Architecture

- **Stack:** Vite 8, React 19, react-router-dom 7 (`BrowserRouter` — URLs are
  `/en/...`). No TypeScript. Supabase only for customer accounts, which are off.
- **Routing & i18n:** `src/App.jsx` renders every route three times via
  `routesFor('')` / `('/en')` / `('/pt')`. Language comes from the URL prefix.
  Translation is a DOM layer (`src/components/TranslationLayer.jsx`) that swaps
  text nodes by **exact string match** against `src/data/translations.js` — so every
  visible EN string needs a key there, and raw catalogue data is marked
  `data-no-translate`. Internal links use `src/components/LocalizedLink.jsx`.
- **Layout of `src/`:** `pages/` (route components), `components/`, `context/`
  (auth, toast), `data/` (imported product data, its corrections and `showrooms.js`),
  `lib/supabase.js` (lazy `getSupabase()` accessor), `utils/`, `styles/`
  (`tokens`, `base`, `layout` and `components`, then one file per area; a later file
  wins over an earlier one, in the order of the imports).
- **Images:** catalogue images live in `public/product-images/**` with generated
  `-w400`/`-w600`/`-w800`/`-w1200`/`-w1600` variants (`node scripts/generate-image-variants.mjs`, which
  also records their widths); pages use `productSrcSet()`. Full-res is kept for the lightbox.

## Database

Nothing on the site uses it while accounts are off. `supabase-schema.sql` is the source of
truth for tables, row rules and policies: `profiles`, `favorites`, `deliveries` and
`delivery_photos` (the last two for `docs/delivery-workflow.md`). Enquiries go by email.
`docs/customer-accounts.md` lists the steps to switch accounts on, in order.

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

### Going back after a bad publication

Every merge into `main` publishes. The last job of "Deploy GitHub Pages" then opens the live site:
five pages with their code and the picture they share, an address that does not exist, `robots.txt`
and the sitemap. It fails when one of them does not answer, or when the pages and the development
screen switch do not agree on being found by search engines.

1. **Put the version before back online:** on GitHub, Actions → "Deploy GitHub Pages" → the last
   good run → "Re-run all jobs". It builds and publishes the same code as that day, in about six
   minutes. GitHub allows this for 30 days after the run.
2. **Take the change out of the code:** open the merged pull request → "Revert" → merge the new
   pull request. Without this step the next merge publishes the problem again.
3. For something older than 30 days, only step 2.

To look at the live site by hand: `node scripts/check-published.mjs <address of the site>`.

### Before the site opens

1. **Who the company is.** Fill in `src/data/company.js`: name, tax number, registered office, register and share
   capital. The tests do not let the site open while one is empty.
2. **The lawyer.** Someone has to read the privacy policy, the cookies and the terms (`src/pages/status-concept-legal.jsx`).
3. **HTTPS.** On GitHub, Settings → Pages → tick "Enforce HTTPS". Then `http://statusconcept.site` has to lead to `https://`.
4. **The shop.** Confirm the phones, the addresses and the hours in `src/data/showrooms.js`.
5. **The old site.** `statusconcept.com` is still online with about 320 addresses, and competes for the same names. On its
   own hosting, send each address to the matching page here (a 301), and answer 410 for the basket, the checkout and the
   account. GitHub Pages cannot do it. Do not touch the mail records of that domain: `info@statusconcept.com` lives there.
   Do it on the same day as the opening, not before.

### The day the site opens

1. In `src/config/sitePhase.js`, turn `developmentGate` off. Nothing else changes with it by hand: the
   screen, the pages that ask search engines to stay out, `robots.txt` and the sitemap follow it.
2. Run `npm run check` and `npm run build`, open a pull request and merge it.
3. Wait for the last job of "Deploy GitHub Pages". It now fails if a page still asks search engines
   to stay out, or if the sitemap is missing or almost empty.
4. Open the site in a private window: the home page, one product and Contact, in English and in Portuguese.
5. In Google Search Console, add the site and send `https://statusconcept.site/sitemap.xml`. With the old site already
   sending its visitors here, use "Change of address" there too.

To close it again, turn the switch on and merge: steps 2 and 3 are the same.

## Working in this repo

`docs/how-to-change-the-site.md` has the steps to add a product, change a text and change the
contacts or hours.

See `CLAUDE.md` for the conventions agents/contributors must follow (links,
i18n contract, Supabase accessor, product data, image variants).
`plans/` holds finished work, kept as a record.
