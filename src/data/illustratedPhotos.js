// Every picture that was made with AI instead of photographed, apart from the settings in `terrace/`. The page and the card of
// a piece say "AI illustration" while one of these is shown, and stop saying it on a photograph.
// A new AI picture goes in this list in the same commit that brings the file.
export const illustratedPhotos = [
  '/photography/dining/bella-table-v2.webp',
  '/photography/dining/bella-chair-v2.webp',
  '/photography/dining/round-table-v2.webp',
  '/product-images/bali-reference-v2/single-v2-studio.webp',
  '/product-images/bali-reference-v2/double-v2-studio.webp',
  '/product-images/bali-reference-v2/armchair-v2-studio.webp',
  // The three Bali pieces on a terrace, on the page of the collection.
  '/product-images/bali-reference-v2/collection-hero-coastal-v3.webp',
  // The crops the lists show of the pictures above.
  '/product-images/list-covers/bali-v2.webp',
  '/product-images/list-covers/bali-lounge-2-v2.webp',
]

const illustrated = new Set(illustratedPhotos)
export const isIllustratedPhoto = image => illustrated.has(image)
// How the names begin of the settings, and of the colours tried on a picture of the list.
const madeFromThem = ['/product-images/terrace/', '/product-images/studio/bali-', '/product-images/studio/local-product-951bb7c63b93-']
/** The same, counting those too: for every place that may show any of them. */
export const isIllustration = image => isIllustratedPhoto(image) || madeFromThem.some(name => image?.startsWith(name))
