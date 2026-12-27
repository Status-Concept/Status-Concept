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

Two of the categories, the sun loungers and the kitchens, show the pictures named `category-…-v1.webp`, which are AI illustrations made from photographs of our own pieces. The other four show photographs: the Berlin, the Florida with the Orlando armchairs, the Bella, and one of the maker for Shade. Their illustrations did not match the real pieces. `node scripts/import-category-photography.mjs` makes their web copies. The Berlin and Bella originals stay here.

Make the other web copies again with `node scripts/import-homepage-photography.mjs`. It fetches a photograph only when its original is missing here.
