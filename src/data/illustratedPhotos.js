import { drawnParasols, parasolPhoto } from './approvedWhitePhotos'

// Internal provenance for images made with AI, apart from the settings in `terrace/`.
// A new AI picture goes in this list in the same commit that brings the file.
export const illustratedPhotos = [
  '/photography/dining/bella-table-v2.webp',
  '/photography/dining/bella-chair-v2.webp',
  '/product-images/bali-reference-v2/single-v3-studio.webp',
  '/product-images/bali-reference-v2/double-v2-studio.webp',
  '/product-images/bali-reference-v2/armchair-v2-studio.webp',
  // The three Bali pieces on a terrace, on the page of the collection.
  '/product-images/bali-reference-v2/collection-hero-coastal-v3.webp',
  // Another colour on a photograph of the same set.
  '/product-images/studio/bella-reclining-sofa-set-beige-beige-v2.webp',
  '/product-images/studio/bella-reclining-sofa-set-dining-set-dark-dark-v2.webp',
  '/product-images/catalogue-photos/reno-bar-chair-lead-chine-v2.webp',
  '/product-images/catalogue-photos/reno-bar-set-4-v2.webp',
  '/product-images/catalogue-photos/round-dining-table-1-v2.webp',
  '/product-images/collection-originals/santorini-coffee-table-1.webp',
  '/product-images/collection-originals/tahiti-coffee-table-1.webp',
  '/product-images/studio/base-corsica-white-v1.webp',
  '/product-images/studio/base-oxford-daybed-v3.webp',
  '/product-images/studio/base-crete-sun-lounger-v1.webp',
  '/product-images/studio/base-gibraltar-v3.webp',
  // The parasols that had no picture on white.
  ...[...drawnParasols].map(parasolPhoto),
  // The categories, on the homepage and on Products.
  '/photography/category-lounge-v1-1440.webp',
  '/photography/category-dining-v1-1440.webp',
  '/photography/category-sunloungers-v2-1440.webp',
  '/photography/category-coffee-tables-v1-1440.webp',
  '/photography/category-kitchens-v1-1440.webp',
  // Finishes seen from the same side as the rest of their product.
  '/product-images/lisbon-chair/white-brown-white-front-v2.webp',
  '/product-images/collection-originals/conrad-side-table-white-v3.webp',
  '/product-images/collection-originals/tokyo-coffee-table-black-black-v4.webp',
  '/product-images/collection-originals/tokyo-coffee-table-black-white-v4.webp',
  '/product-images/collection-originals/tokyo-coffee-table-white-light-grey-v4.webp',
  '/product-images/collection-originals/tokyo-coffee-table-white-white-v4.webp',
  // The crops the lists show of the pictures above.
  '/product-images/list-covers/bali-v3.webp',
  '/product-images/list-covers/bali-lounge-2-v2.webp',
  '/product-images/list-covers/bella-dining-armchair.webp',
  '/product-images/list-covers/corsica-v5.webp',
  '/product-images/list-covers/local-product-2c87b088d9e8-v3.webp',
  '/product-images/list-covers/local-product-3bc4a92b4f03-v2.webp',
  '/product-images/list-covers/local-product-curated-celia-dining-armchair-artie-ivory-white-dune-v3.webp',
  '/product-images/list-covers/santorini-coffee-table.webp',
  '/product-images/list-covers/tokyo-coffee-table.webp',
]

const illustrated = new Set(illustratedPhotos)
// How the names begin of the settings, and of the colours tried on a picture of the list.
const madeFromThem = ['/product-images/terrace/', '/product-images/studio/bali-', '/product-images/studio/local-product-951bb7c63b93-', '/product-images/studio/gibraltar-', '/product-images/studio/oxford-daybed-plain-', '/product-images/studio/table-lisbon-', '/product-images/studio/table-florida-', '/product-images/studio/table-laguna-']
/** The one rule for every place that shows a picture with a name. */
export const isIllustration = image => illustrated.has(image) || madeFromThem.some(name => image?.startsWith(name))
