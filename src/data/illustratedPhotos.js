import { drawnParasols, parasolPhoto } from './approvedWhitePhotos'

// Every picture that was made with AI instead of photographed, apart from the settings in `terrace/`. The page and the card of
// a piece say "AI illustration" while one of these is shown, and stop saying it on a photograph.
// A new AI picture goes in this list in the same commit that brings the file.
export const illustratedPhotos = [
  '/photography/dining/bella-table-v2.webp',
  '/photography/dining/bella-chair-v2.webp',
  // The round table with each of its ceramic tops.
  '/product-images/studio/table-round-P1-snow-mountain-v2.webp',
  '/product-images/studio/table-round-P1-armani-grey-v2.webp',
  '/product-images/studio/table-round-P1-australia-sandstone-v2.webp',
  '/product-images/studio/table-round-P1-beige-cement-v2.webp',
  '/product-images/bali-reference-v2/single-v3-studio.webp',
  '/product-images/bali-reference-v2/double-v2-studio.webp',
  '/product-images/bali-reference-v2/armchair-v2-studio.webp',
  // The three Bali pieces on a terrace, on the page of the collection.
  '/product-images/bali-reference-v2/collection-hero-coastal-v3.webp',
  '/product-images/catalogue-photos/reno-bar-set-4.webp',
  '/product-images/collection-originals/tokyo-coffee-table-black-black.webp',
  '/product-images/collection-originals/tokyo-coffee-table-white-light-grey.webp',
  '/product-images/collection-originals/tokyo-coffee-table-black-white.webp',
  '/product-images/collection-originals/tokyo-coffee-table-white-white.webp',
  '/product-images/collection-originals/santorini-coffee-table-1.webp',
  '/product-images/collection-originals/tahiti-coffee-table-1.webp',
  '/product-images/studio/base-corsica-white-v1.webp',
  '/product-images/studio/base-oxford-daybed-v3.webp',
  '/product-images/studio/base-crete-sun-lounger-v1.webp',
  // The parasols that had no picture on white.
  ...[...drawnParasols].map(parasolPhoto),
  // The categories, on the homepage and on Products.
  '/photography/category-lounge-v1-1440.webp',
  '/photography/category-dining-v1-1440.webp',
  '/photography/category-tables-v1-1440.webp',
  '/photography/category-sunloungers-v1-1440.webp',
  '/photography/category-shade-v1-1440.webp',
  '/photography/category-kitchens-v1-1440.webp',
  // The crops the lists show of the pictures above.
  '/product-images/list-covers/bali-v3.webp',
  '/product-images/list-covers/bali-lounge-2-v2.webp',
  '/product-images/list-covers/bella-dining-armchair.webp',
]

const illustrated = new Set(illustratedPhotos)
// How the names begin of the settings, and of the colours tried on a picture of the list.
const madeFromThem = ['/product-images/terrace/', '/product-images/studio/bali-', '/product-images/studio/local-product-951bb7c63b93-']
/** The one rule for every place that shows a picture with a name. */
export const isIllustration = image => illustrated.has(image) || madeFromThem.some(name => image?.startsWith(name))
