// Every picture on a white ground that was made with AI instead of photographed. The page and the card of
// a piece say "AI illustration" while one of these is shown, and stop saying it on a photograph.
// A new AI picture goes in this list in the same commit that brings the file.
export const illustratedPhotos = [
  '/photography/dining/bella-table-v2.webp',
  '/photography/dining/bella-chair-v2.webp',
  '/photography/dining/round-table-v2.webp',
  '/product-images/bali-reference-v2/single-v2-studio.webp',
  '/product-images/bali-reference-v2/double-v2-studio.webp',
  '/product-images/bali-reference-v2/armchair-v2-studio.webp',
  // The crops the lists show of the pictures above.
  '/product-images/list-covers/bali-v2.webp',
  '/product-images/list-covers/bali-lounge-2-v2.webp',
]

const illustrated = new Set(illustratedPhotos)
export const isIllustratedPhoto = image => illustrated.has(image)
