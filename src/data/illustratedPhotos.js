// Every picture on a white ground that was made with AI instead of photographed. The page and the card of
// a piece say "AI illustration" while one of these is shown, and stop saying it on a photograph.
// A new AI picture goes in this list in the same commit that brings the file.
export const illustratedPhotos = [
  '/photography/dining/bella-table-v2.webp',
  '/photography/dining/bella-chair-v2.webp',
  '/photography/dining/round-table-v2.webp',
]

const illustrated = new Set(illustratedPhotos)
export const isIllustratedPhoto = image => illustrated.has(image)
