# CLAUDE.md

Commands: `npm run dev` | `build` | `lint` | `test` | `check` (lint+test) | `preview`
Always run `npm run lint` and `npm test` before declaring work done.
Steps to add a product, change a text or change contacts: `docs/how-to-change-the-site.md`.

## Architecture

Vite 8 + React 19 SPA, `BrowserRouter` (URLs are `/en/...`). Routes render three
times in `src/App.jsx` via `routesFor('')` / `('/en')` / `('/pt')`. Every page
is `React.lazy` except the homepage; the Supabase SDK is dynamic-imported too,
so the entry chunk stays small.

`scripts/build-route-pages.mjs` generates static route entry pages for GitHub
Pages. Keep its route list aligned with App.jsx. It draws each page with the site's own
components (`src/openingView.jsx`), so the file asks early for the first photograph and brings the
first screen drawn (`scripts/opening-pages.mjs`) until the code arrives. That only happens with the
development screen off, and a component that reads `window` while rendering breaks the build. Legacy hash links migrate
before mounting via `src/utils/legacyUrl.js`; preserve query strings.

Category pages have their own addresses (`/products/lounge`, from
`src/utils/categoryPaths.js`). Links may still say `/products?cat=lounge`:
`withLang` turns them into the address, and old links redirect.

A product's address can differ from its id (`src/utils/productSlugs.js`). Keep writing
`/product/<id>`: `withLang` turns it into the address and adds the final slash the pages
are served at. To rename an address, change that file; the id and saved pieces stay.

## Rules

- **Internal links:** use `src/components/LocalizedLink.jsx`. Imperative
  navigation: `useLocalizedNavigate`. Never a raw `<a href="/...">` for an
  internal route (it causes a full reload). There is no text-matching
  nav interceptor anymore — links carry their own destination.
- **i18n:** `src/components/TranslationLayer.jsx` translates by **exact trimmed
  string match** against the dictionary in `src/data/translations.js`. Consequences:
  - every new user-visible EN string needs a key there, or it renders in EN;
  - the dictionary and the other texts only Portuguese needs come in a file of their own, with the first
    Portuguese page (`src/utils/portuguese.js`): read them with `portuguese()`, never import them in a page;
  - if you change copy in JSX, update the matching key (`translations.test.js` fails for a key nothing writes);
  - wrap **raw catalog data** (product names, SKUs, dimensions, collection
    labels) in `data-no-translate` so a product literally named "New"/"All"
    isn't force-translated.
- **Supabase:** use the async accessor `getSupabase()` from `src/lib/supabase.js`
  (never re-add a top-level `createClient`). `isSupabaseConfigured` is the sync
  flag for initial UI state.
- **Enquiries:** with `SITE_FEATURES.enquiryEmail` on, the contact form posts to
  `workers/enquiry`, a Cloudflare Worker that emails the showroom and is deployed
  on its own (see its README). With it off, the form opens the visitor's own email
  program. The privacy policy follows the same switch.
- **Product data** (`src/data/catalogProducts.js`, `glatzProducts.js`,
  `kitchenProducts.js`) stays as it was imported: do not edit it. The folder it came
  from is not in the repository, so it cannot be generated again either. Corrections go
  in `displayOverrides.js` (names, photographs), `kitchenDetails.js`, `kitchenCopy.js` and
  `kitchenTitles.js` (kitchens), and `glatzDetails.js` (parasols). Files named
  `*.generated.js` are written by the script in their first line.
- **What visitors receive:** `productCatalog.source.js` and `productPages.source.js` put the whole
  catalogue together. Pages read `productCatalog.js` and `productPages.js`, which take the result of
  `publicCatalogue.js`, `productSheets.js`, `publicThumbnails.js`, `shadeModels.js` and `kitchenRanges.js`. The build
  replaces those five with their values (`scripts/public-data.mjs`): never import a source, `glatzProducts.js` or
  `kitchenProducts.js` from a page. In `npm run dev` they just run, so an edit shows at once.
- **Images:** pictures under `public/product-images/**` have generated `-w400`/`-w600`/`-w800`
  copies, with `-w1200` and `-w1600` for the wider ones (`copyWidths` says which); every `<img>` of them uses `productSrcSet()` from
  `src/utils/imageVariants.js`. After adding product images, run
  `node scripts/generate-image-variants.mjs`, which also records their widths.
- **Contact data** (phones, email, addresses, hours) lives in
  `src/data/showrooms.js`. The structured data and the search descriptions take them from there.
- **Database:** `supabase-schema.sql` is the source of truth for DDL/policies —
  any new table/policy goes there first.
- **Env:** never commit `.env`. The anon key is publishable-class but still
  never paste values into code/docs.
