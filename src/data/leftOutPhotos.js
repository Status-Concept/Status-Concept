// Photographs of the catalogue that the pages no longer show: taken in the showroom (owner, 25-12-2026),
// or a detail that would take their place in the gallery.
const showroom = ['corsica/01', 'lisbon-dining-table-lisbon-armchair/01']
const details = ['corsica/06', 'corsica/07'] // a leg, without the piece
const left = new Set([...showroom, ...details].map(name => `/product-images/catalog/${name}.webp`))

/** The photographs to show, or the white one when none is left. */
export function withoutLeftOut(images, white) {
  const kept = images.filter(image => !left.has(image))
  return kept.length || !white ? kept : [white]
}
