# Status Concept photography shortlist

> **A record of 8 October 2026.** The placements below are those of that day. `src/data/homeHero.js` has the
> photographs that open the homepage now.

Retrieved 8 October 2026 from the original homepage's Revolution Slider `data-lazyload` URLs. The source URLs and the widths of the web copies are in `scripts/import-homepage-photography.mjs`. Originals are preserved here; uncropped WebP copies live in `public/photography`.

All seven retrieved files are 1440 × 808. These are the largest gallery files retrieved, not proof that larger supplier originals do not exist. No upscaling or invented surroundings were applied. Two of them are shown as corrected copies, kept beside their originals: `berlin-v2.webp` (its cushions in the sofa's own grey fabric) and `florida-orlando-v2.webp` (the frames in our Beige).

| Subject | Placement |
| --- | --- |
| Sicily Modular Set | First homepage carousel slide |
| Berlin Modular Sofa | Lounge category and carousel |
| Florida table / Orlando armchairs | Dining category and Projects page |
| Bella Reclining Sofa Set | Coffee and side tables category |
| Reno Sofa Set | Carousel |
| Quinta do Lago showroom, view 1 | Homepage showroom section |
| Quinta do Lago showroom, view 2 | Reserved alternate |

These are catalogue gallery scenes, not verified Status Concept client installations. They must not be labelled as completed Algarve projects. Public availability does not verify supplier licensing; confirm usage rights and current models before publication.

The broader structure/UX brief is separate from this photography pass. Featured-product sections, scene hotspots, new navigation, project enquiries, filters and other roadmap features are not implemented by this change. Existing catalogue specifications and isolated product images remain intact. Additional Conrad/Corsica, Antalya, accessories, real Almancil showroom and authorised client-project imagery still need individual selection and verification.

Five of the categories (lounge, dining, sun loungers, coffee tables and kitchens) show the pictures named `category-…-1440.webp` that `src/data/illustratedPhotos.js` lists, which are AI illustrations made from photographs of our own pieces. Shade shows a photograph of the maker. `node scripts/import-category-photography.mjs` makes their web copies. The Berlin and Bella originals stay here.

Make the other web copies again with `node scripts/import-homepage-photography.mjs`. It fetches a photograph only when its original is missing here.
