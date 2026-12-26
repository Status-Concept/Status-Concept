// Photographs of the catalogue that the pages no longer show: taken in the showroom (owner, 25 and 26-12-2026),
// or a detail that would take their place in the gallery.
const showroom = ['lisbon-dining-table-lisbon-armchair/01', 'aruba-s-lounge/01', 'bora-bora-slim/01', 'maui/01']
// The Corsica is sold plain: these show another one, with stitched bands across the fabric.
const banded = ['corsica/01', 'corsica/02', 'corsica/03', 'corsica/04', 'corsica/05']
const details = ['corsica/06', 'corsica/07'] // a leg, without the piece
const left = new Set([...showroom, ...banded, ...details].map(name => `/product-images/catalog/${name}.webp`))

/** The build does not publish these either (scripts/pages-assets.mjs). */
export const isLeftOut = image => left.has(image)

/** The photographs to show, or the white one when none is left. */
export function withoutLeftOut(images, white) {
  const kept = images.filter(image => !isLeftOut(image))
  return kept.length || !white ? kept : [white]
}
