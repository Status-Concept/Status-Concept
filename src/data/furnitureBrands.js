// The brand of each piece of furniture, by the rules of the owner (25-12-2026), in this order:
//   a product whose maker the catalogue names keeps it, as the Glatz parasols and the kitchens do;
//   anything with rope is ABLE; every table is ABLE; upholstered without rope is DIVANO.
// A set with pieces of both says the brand of each. Whether a piece has rope was read from its photographs.
export const BRANDS = ['ABLE', 'DIVANO']

const rope = new Set([
  'duna', 'local-product-d4a5fba0f1ba', 'lisbon-dining-armchair', 'orlando-dining-armchair', 'miami-dining-chair',
  'laguna-dining-chair', 'reno-dining-chair', 'reno-bar-chair',
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune', 'local-product-curated-celia-living-armchair-artie-ivory-white-dune',
])

const tables = new Set([
  'florida-dining', 'local-product-2c87b088d9e8', 'local-product-3bc4a92b4f03', 'bella-dining-table', 'laguna-dining-table', 'round-dining-table',
  'berlin-coffee-table', 'berlin-side-table', 'side-table-tray',
  'tokyo-coffee-table', 'bora-bora-coffee-table', 'bari-firepit-coffee-table', 'santorini-coffee-table', 'tahiti-coffee-table', 'cuba-side-table', 'conrad-side-table', 'u-shaped-side-table',
])

const upholstered = new Set([
  'antigua-xl-lounge', 'antigua-canvas', 'antigua-open-frame', 'antigua-sofa-pair', 'antigua-two-seater', 'antigua-three-seater', 'bali-lounge-2', 'local-product-e1b6a6b0bc6b',
  'bali', 'berlin-armchair', 'berlin-modular-sofa', 'berlin-three-seater', 'berlin-sun-lounger', 'cairo-sofa-set', 'dijon',
  'dunbar-lounge', 'local-product-79d24eb70f26', 'local-product-0b480251a4ef', 'manila', 'oxford-modular-sofa', 'oxford', 'santorini-lounge', 'seville',
  'sicily-modular-set', 'sicily-chaise', 'versailles-lounge', 'zagreb', 'athens', 'crete-lounger', 'crete-sun-lounger', 'gibraltar', 'tahiti', 'antalya-daybed',
  'zanzibar-dining-armchair', 'bella-dining-armchair', 'bora-bora-bar-chair',
])

const upholsteredWithCoffeeTable = new Set([
  'berlin', 'berlin-nature-grey-set', 'bella-reclining-sofa-set', 'bella-reclining-sofa-set-dining-set', 'luanda', 'luanda-2',
  'oxford-2', 'dakkar', 'tokyo-lounge', 'armona-lounge', 'aruba-s-lounge', 'tahiti-2',
])
const upholsteredChairsWithTable = new Set(['bora-bora-slim'])

// Mesh seats: no rule covers them. They show no brand until the owner names it. Never guess one.
export const brandToConfirm = new Set(['conrad', 'corsica', 'maui', 'panama-sun-lounger', 'bern-dining-armchair'])

const able = piece => ({ piece, brand: 'ABLE' })
const divano = piece => ({ piece, brand: 'DIVANO' })

function piecesOfSet(id) {
  if (rope.has(id) || tables.has(id)) return [able()]
  if (upholstered.has(id)) return [divano()]
  if (upholsteredWithCoffeeTable.has(id)) return [divano('seating'), able('table')]
  if (upholsteredChairsWithTable.has(id)) return [able('table'), divano('chair')]

  return []
}

/** The brands of a product: one without a piece when the whole product has it, or one for each piece of a set. */
export function brandPieces({ id, setId, category, supplier }) {
  if (category === 'shade' || category === 'kitchen') return []
  return supplier ? [{ brand: supplier }] : piecesOfSet(setId || id)
}

/** The names alone, for the search and the filter. */
export const brandsOf = product => [...new Set(brandPieces(product).map(({ brand }) => brand))]

/** The brand of the whole product, or undefined when its pieces differ or one of them has none yet. */
export const wholeBrand = product => brandPieces(product).find(({ piece }) => !piece)?.brand

const PIECES = { seating: ['Seating', 'Assentos'], chair: ['Chairs', 'Cadeiras'], table: ['Table', 'Mesa'] }

/** What cards and pages write: ["DIVANO"], or ["Seating: DIVANO", "Table: ABLE"]. */
export const brandText = (product, pt) => brandPieces(product).map(({ piece, brand }) => (piece ? `${PIECES[piece][pt ? 1 : 0]}: ${brand}` : brand))
