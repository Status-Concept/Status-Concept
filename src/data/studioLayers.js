import { studioPhotos } from './studioPhotos.generated.js'

// Cut-outs repaired by hand in December 2026: torn edges, missing feet, bleached or stained cushions, ragged shadows.
// They are listed by photograph, not by layer: a new run of scripts/studio-catalogue.mjs may number its
// layers differently and must neither lose nor misplace them. -v2 keeps cached copies from showing.
const repaired = {
  '/src/colour-preview/images/antigua-xl-original-v5.webp': 'base-antigua-xl-v3',
  '/product-images/bali-reference-v2/armchair-v2-studio.webp': 'base-bali-v2',
  '/product-images/bali-reference-v2/double-v2-studio.webp': 'base-bali-double-v2',
  '/product-images/bali-reference-v2/single-v2-studio.webp': 'base-bali-single-v2',
  '/src/colour-preview/images/crete-original-v3.webp': 'base-crete-v2',
  '/src/colour-preview/images/gibraltar-original-v5.webp': 'base-gibraltar-v2',
  '/product-images/corrections/264-luanda-2.webp': 'base-luanda-v2',
  '/product-images/cards-white-v1/luanda-2.webp': 'base-luanda-v2',
  '/product-images/corrections/270-luanda.webp': 'base-luanda-lounge-v2',
  '/product-images/cards-white-v1/luanda.webp': 'base-luanda-lounge-v2',
  '/src/colour-preview/images/oxford-original-v3.webp': 'base-oxford-v2',
  '/src/colour-preview/images/oxford-daybed-original-v3.webp': 'base-oxford-daybed-v2',
  '/src/colour-preview/images/oxford-modular-original-v3.webp': 'base-oxford-modular-v2',
  '/product-images/collection-originals/antigua-open-frame-1.webp': 'photo-antigua-open-frame-1-v2',
  '/product-images/collection-originals/antigua-sofa-pair-1.webp': 'photo-antigua-sofa-pair-1-v2',
  '/product-images/collection-originals/antigua-sofa-pair-2.webp': 'photo-antigua-sofa-pair-2-v2',
  '/product-images/collection-originals/antigua-sofa-pair-5.webp': 'photo-antigua-sofa-pair-5-v2',
  '/product-images/berlin-catalogue/berlin-studio.webp': 'photo-berlin-1-v2',
  '/product-images/berlin-catalogue/three-seat-studio.webp': 'photo-berlin-2-v2',
  '/product-images/berlin-catalogue/armchair-v2-studio.webp': 'photo-berlin-3-v2',
  '/product-images/collection-originals/berlin-armchair-2.webp': 'photo-berlin-armchair-2-v2',
  '/product-images/collection-originals/berlin-armchair-3.webp': 'photo-berlin-armchair-3-v2',
  '/product-images/berlin-catalogue/modular-studio.webp': 'photo-berlin-modular-sofa-1-v2',
  '/product-images/berlin-catalogue/modular-u-studio.webp': 'photo-berlin-modular-sofa-2-v2',
  '/product-images/berlin-catalogue/modular-front-studio.webp': 'photo-berlin-modular-sofa-3-v2',
  '/product-images/berlin-catalogue/modular-side-studio.webp': 'photo-berlin-modular-sofa-4-v2',
  '/product-images/collection-originals/berlin-side-table-2.webp': 'photo-berlin-side-table-2-v2',
  '/product-images/collection-originals/berlin-three-seater-2.webp': 'photo-berlin-three-seater-2-v2',
  '/product-images/collection-originals/berlin-three-seater-3.webp': 'photo-berlin-three-seater-3-v2',
  '/product-images/lisbon-chair/white-brown-taupe-2.webp': 'photo-lisbon-dining-armchair-2-v2',
  '/product-images/catalogue-photos/lisbon-round-1.webp': 'photo-local-product-26644af809e8-1-v2',
  '/product-images/catalogue-photos/luanda-corner-1.webp': 'photo-local-product-0b480251a4ef-1-v2',
  '/product-images/catalogue-photos/luanda-corner-2.webp': 'photo-local-product-0b480251a4ef-2-v2',
  '/product-images/catalogue-photos/luanda-corner-3.webp': 'photo-local-product-0b480251a4ef-3-v2',
  '/product-images/catalogue-photos/reno-bar-table-2.webp': 'photo-local-product-3bc4a92b4f03-2-v2',
  '/product-images/catalogue-photos/laguna-reno-1.webp': 'photo-local-product-7bd1a805d19d-1-v2',
  '/product-images/catalogue-photos/bella-dining-1.webp': 'photo-local-product-951bb7c63b93-1-v2',
  '/product-images/catalogue-photos/reno-bar-set-2.webp': 'photo-local-product-c014dbcbcb5b-2-v2',
  '/product-images/collection-originals/side-table-tray-2.webp': 'photo-side-table-tray-2-v2',
  '/product-images/collection-originals/side-table-tray-6.webp': 'photo-side-table-tray-6-v2',
  '/product-images/catalog/snooze-emu/01-v2.webp': 'photo-snooze-emu-1-v3',
  '/product-images/cards-white-v1/snooze-emu.webp': 'photo-snooze-emu-1-v3',
  '/product-images/catalog/snooze-emu/02-v2.webp': 'photo-snooze-emu-2-v3',
  '/product-images/catalog/snooze-emu/03-v2.webp': 'photo-snooze-emu-3-v3',
  '/product-images/catalog/snooze-emu/04-v2.webp': 'photo-snooze-emu-4-v3',
  '/product-images/catalog/snooze-emu/05-v2.webp': 'photo-snooze-emu-5-v3',
  '/product-images/catalog/snooze-emu/06-v2.webp': 'photo-snooze-emu-6-v3',
  '/product-images/catalog/snooze-emu/07-v2.webp': 'photo-snooze-emu-7-v3',
  '/product-images/catalog/snooze-emu/08-v2.webp': 'photo-snooze-emu-8-v3',
}

// Outdoor kitchens, by product id. Each has one photograph on white, saved under two paths.
// Repaired from the maker's photographs: worktops, shelves, displays, printed text and knobs.
const repairedKitchens = new Set([
  '4-burner-black-stainless-steel-gas-barbecue',
  '6-burner-black-stainless-steel-gas-barbecue',
  'black-stainless-steel-double-door-cabinet-with-granite-top',
  'black-stainless-steel-double-fridge-cabinet-with-granite-top',
  'black-stainless-steel-large-3-drawer-cabinet-with-granite-top',
  'black-stainless-steel-sear-station-with-granite-top',
  'black-stainless-steel-single-fridge-cabinet-with-granite-top',
  'black-stainless-steel-sink-and-fridge-cabinet-with-granite-top',
  'black-stainless-steel-waste-bin-cabinet',
  'teak-carbon-line-4-burner-black-stainless-steel-bbq-cabinet-with-ceramic-top',
  'teak-carbon-line-4-burner-stainless-steel-bbq-cabinet-with-ceramic-top',
  'teak-carbon-line-6-burner-black-stainless-steel-bbq-cabinet-with-ceramic-top',
  'teak-carbon-line-6-burner-stainless-steel-bbq-cabinet-with-ceramic-top',
  'teak-carbon-line-black-double-fridge-cabinet-with-ceramic-top',
  'teak-carbon-line-black-solid-stainless-single-fridge-cabinet-with-ceramic-top',
  'teak-carbon-line-black-stainless-solid-double-fridge-cabinet-with-ceramic-top',
  'teak-carbon-line-kamado-table',
  'teak-carbon-line-modular-outdoor-kitchen-3-drawer-cabinet-with-ceramic-top',
  'teak-carbon-line-modular-outdoor-kitchen-add-on-double-shelf',
  'teak-carbon-line-modular-outdoor-kitchen-add-on-slatted-shelf-with-hook-on-boxes',
  'teak-carbon-line-outdoor-kitchen-2-door-add-on-cabinet-with-ceramic-top',
  'teak-carbon-line-outdoor-kitchen-island-unit-with-ceramic-top',
  'teak-carbon-line-solid-stainless-steel-double-fridge-cabinet-with-ceramic-top',
  'teak-carbon-line-solid-stainless-steel-single-fridge-cabinet-with-ceramic-top',
  'teak-carbon-line-stainless-steel-double-fridge-cabinet-with-ceramic-top',
  'teak-modular-outdoor-kitchen-barbecue-unit-with-4-burner-barbecue',
  'teak-modular-outdoor-kitchen-barbecue-unit-with-6-burner-barbecue',
  'teak-modular-outdoor-kitchen-sink-cabinet-with-ceramic-top',
])
const kitchenLayer = path => {
  const id = path.match(/^\/product-images\/(?:cards-white-v1\/|corrections\/\d+-)(.+)\.webp$/)?.[1]
  return repairedKitchens.has(id) && 'photo-' + id + '-1-v2'
}

// Photograph -> name of its cut-out in public/product-images/studio.
export const studioLayers = Object.fromEntries(Object.entries({ ...studioPhotos, ...repaired })
  .map(([path, layer]) => [path, kitchenLayer(path) || layer]))
