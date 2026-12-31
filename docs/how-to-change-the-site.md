# How to change the site

Three common changes, step by step. The rules behind them are in `CLAUDE.md`.
Before each one: a new branch from `main`. After each one: `npm run check`, then `npm run build` and `npm run preview` to look at it.

## Add a product

1. **Photographs.** Put them in `public/product-images/collection-originals/`, named `<id>-1.webp`, `<id>-2.webp` and so on,
   the main one first. White background, WebP, 1600 px wide or more. The id is the lower-case name with hyphens and starts with the
   collection: `berlin-footstool`. It never changes afterwards, because saved pieces and old links use it.
2. **Smaller copies.** `node scripts/generate-image-variants.mjs` makes them and records their widths, then
   `node scripts/lighten-pictures.mjs` makes too heavy a photograph lighter.
3. **The product.** One line in `records`, in `src/data/collectionOriginals.js`: id, English name, Portuguese name, type, fabric of the
   photograph (or `''`), number of photographs, English text, Portuguese text. The types are the ones already in that list. The
   collection and the category come from the id and the type.
   - Another colour of a piece that has its own page is not a new product: it goes in the colours of that piece.
   - Coffee and side tables with finishes to choose go in `src/data/lowTables.js`, and tables and chairs that were part of a dining
     set in `src/data/diningPieces.js`.
   - A new collection shows the photograph of one of its pieces. For a photograph of its own, add it in `src/data/collectionCovers.js`.
   - Parasols go in `glatzDetails.js` and kitchens in `kitchenDetails.js`, which correct the imported lists.
4. **Facts.** Only what the showroom or the maker gives in writing. Sizes go in `src/data/furnitureSizes.js`; a new name of a piece
   there needs its Portuguese in `src/data/productCopyPt.js`. Without a size, the page offers to ask for it. For many products at
   once, fill in `docs/product-facts.csv` and run `node scripts/apply-product-facts.mjs`. After adding or removing products, run
   `node scripts/export-missing-product-facts.mjs` first: it lists what is missing today and keeps the answers already written.
   The line of a product that left the site stops the second command, which says its number: take that line out of the sheet.
5. **Address.** It is `/product/<id>/`. To show another one, add a line to `src/utils/productSlugs.js`.
6. **Tests.** Some of them know the catalogue as it is, and fail until it is written there:
   - the number of pieces, in `src/data/catalogueFacts.js`;
   - the lists of ids in the tests of a collection (`src/data/berlinCollection.test.js`) and of the search
     (`src/utils/productSearch.test.js`): add the new one where it belongs;
   - `src/pages/page-output.test.jsx`, which keeps a record of every page. Look at the pages it names: the new product, the lists it
     is in and the pieces that suggest it. When they are right, accept them with
     `npx vitest run src/pages/page-output.test.jsx --update`.

To take a product off the site, add its id to `src/data/discontinuedCatalogueProducts.js`. Its address keeps working and offers similar pieces.

## Add a fabric, a rope or a table finish

1. **The photograph.** Put it in `public/materials/`, in `sunbrella`, `fabric`, `rope` or `table`. It has to be the maker's own,
   at least 2448 px wide: the Materials page shows a strip of it that wide, and a sample is never enlarged. Say who made it in
   `docs/photography/README.md`.
2. **The entry.** Fabrics and ropes are in `src/data/fabrics.js`, table finishes in `src/data/tableFinishes.js`. A fabric only joins
   the choices of a piece when there is a picture of the piece in it.
3. **The copies.** Run `node scripts/generate-sample-copies.mjs`. It makes the missing ones in `public/materials/detail/`.
4. **The width.** Add the width of the new photograph to `sampleWidths`, in `src/utils/imageVariants.js`, when it differs from the
   others of its folder. `src/utils/imageVariants.test.js` fails until it is right, and counts the samples.
5. **The weight.** `src/data/sampleCopies.test.jsx` weighs the largest copy a phone can ask for. Keep it light.

## Collections, Inspiration and illustrations

- **A collection is one card in Products.** In Lounge, Dining and Coffee & side tables, two pieces or more with the same `collectionName`
  join in one card, which opens all the pieces of that collection. It happens by itself: nothing has to be listed. Two places need the
  name: `COLLECTIONS` in `src/utils/siteMetadata.js`, for the title search engines show, and `src/data/collectionCovers.js`, when the
  card should show the whole collection and not its first piece. The tests say when the first is missing.
- **Sets of a table and its chairs live on Inspiration**, in `src/data/inspirationSets.js`, each with links to its pieces. A set with
  fewer than two pieces on the site offers "Request a proposal" too. The old address of a set leads to its place on that page.
- **The settings at the top of Inspiration** are the list `featured`, in `src/pages/status-concept-images.jsx`. Photographs come first
  and illustrations last.
- **The site keeps a record of the pictures made with AI**, and does not write it on them. Settings (`public/product-images/terrace/`)
  count by themselves. Any other picture made with AI goes in `src/data/illustratedPhotos.js`, in the same commit that brings the file.
- **A new setting for a piece** goes in `public/product-images/terrace/` with the id of the piece, and the id in `ids` of
  `src/data/terraceScenes.js`. A second one takes a new name (`-v2`, `-v3`) and its id goes in that number of `versions`, so nobody
  keeps seeing the old copy. In a list, a chair or a table of a set shows the setting of the set (`setOf`, in the same file),
  even with one of its own, unless its id is in `besideTheTable`.
- **A photograph that leaves the site** can stay in the repository. Its name goes in `src/data/leftOutPhotos.js`, or out of the list of the piece that shows it.

## Change a text

1. Search for the sentence in `src/`. It is in one of three places:
   - in a page or component, as `pt ? 'Português' : 'English'`: change both there;
   - in a page, only in English: change it there **and** its key in `src/data/translations.js`, which holds the Portuguese. The key is
     the exact English text;
   - in a data file, as a pair, English first: `productTexts.js` and `collectionOriginals.js` (furniture), `kitchenCopy.js` and
     `kitchenTitles.js` (kitchens), `glatzDetails.js` (parasols), `listTexts.js` (the introductions of the lists),
     `src/utils/siteMetadata.js` (titles and descriptions for search engines).
2. `npx vitest run src/data/translations.test.js` finds a key that no page writes any more.
3. A text of a product or a list also changes the record of the pages: see "Tests" above.

Never edit `catalogProducts.js`, `glatzProducts.js`, `kitchenProducts.js` or a `*.generated.js` file.

## Change contacts and hours

1. Phones, email, addresses, map links and hours are in `src/data/showrooms.js`, and only there. The pages, the footer, the text for
   search engines and the WhatsApp links read them.
2. The days are there too, in English and Portuguese. When they change, change `HOURS` and the three lines of `OPENING` below it.
3. The name, tax number and address of the company are in `src/data/company.js`.
4. The privacy policy (`src/pages/status-concept-legal.jsx`) shows the same contacts. When what it says changes, change its date too.
5. The form that sends email has its own settings: see `workers/enquiry/README.md`.
