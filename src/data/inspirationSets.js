// Tables photographed with their chairs. They are not products: each piece has a page of its own and the
// whole table is shown on Inspiration, at #<address of the set>. The page draws from this file alone, so it does
// not load the catalogue; inspirationSets.test.js compares the names with it. A set whose pieces do not
// all have a page yet offers a proposal instead.
const lisbonTable = { id: 'local-product-2c87b088d9e8', name: 'Lisbon Dining Table', ptName: 'Mesa de jantar Lisbon', thumbnail: '/product-images/list-covers/local-product-2c87b088d9e8-v3.webp' }
const lisbonChair = { id: 'lisbon-dining-armchair', name: 'Lisbon Dining Armchair', ptName: 'Cadeira de jantar Lisbon com braços', thumbnail: '/product-images/list-covers/lisbon-dining-armchair-v2.webp' }
const lagunaTable = { id: 'laguna-dining-table', name: 'Laguna Dining Table', ptName: 'Mesa de jantar Laguna', thumbnail: '/product-images/studio/table-laguna-P1-snow-mountain-v2.webp' }

export const inspirationSets = [
  {
    id: 'laguna-dining-set', name: 'Laguna Dining Set', ptName: 'Conjunto de jantar Laguna',
    collection: 'Laguna', image: 'catalog/laguna-dining-set/01', scene: 'terrace/laguna-dining-set-v2',
    pieces: [lagunaTable, { id: 'laguna-dining-chair', name: 'Laguna Dining Chair', ptName: 'Cadeira de jantar Laguna' }],
  },
  {
    id: 'lisbon-dining-table-lisbon-armchair', name: 'Lisbon Dining Table & Armchairs', ptName: 'Mesa de jantar e cadeiras com braços Lisbon',
    collection: 'Lisbon', image: 'terrace/lisbon-dining-table-lisbon-armchair', pieces: [lisbonTable, lisbonChair],
  },
  {
    id: 'local-product-951bb7c63b93', name: 'Bella Dining Table & Armchairs', ptName: 'Mesa de jantar e cadeiras com braços Bella',
    collection: 'Bella', image: 'catalogue-photos/bella-dining-1', scene: 'terrace/local-product-951bb7c63b93-v2',
    pieces: [
      { id: 'bella-dining-table', name: 'Bella Dining Table', ptName: 'Mesa de jantar Bella', thumbnail: '/photography/dining/bella-table-v2.webp' },
      { id: 'bella-dining-armchair', name: 'Bella Dining Armchair', ptName: 'Cadeira de jantar Bella com braços' },
    ],
  },
  {
    id: 'orland-dining-set', name: 'Florida Dining Table & Orlando Armchairs', ptName: 'Mesa de jantar Florida e cadeiras com braços Orlando',
    collection: 'Florida & Orlando', image: 'catalog/orland-dining-set/01', scene: 'terrace/orland-dining-set',
    pieces: [
      { id: 'florida-dining', name: 'Florida Dining Table', ptName: 'Mesa de jantar Florida', thumbnail: '/product-images/studio/table-florida-240-P1-snow-mountain-v3.webp' },
      { id: 'orlando-dining-armchair', name: 'Orlando Dining Armchair', ptName: 'Cadeira de jantar Orlando com braços' },
    ],
  },
  {
    id: 'zanzibar-dinning', name: 'Lisbon Dining Table & Zanzibar Armchairs', ptName: 'Mesa de jantar Lisbon e cadeiras com braços Zanzibar',
    collection: 'Lisbon & Zanzibar', image: 'catalog/zanzibar-dinning/01', scene: 'terrace/zanzibar-dinning',
    pieces: [lisbonTable, { id: 'zanzibar-dining-armchair', name: 'Zanzibar Dining Armchair', ptName: 'Cadeira de jantar Zanzibar com braços' }],
  },
  {
    id: 'bern', name: 'Bern Dining Set', ptName: 'Conjunto de jantar Bern',
    collection: 'Bern', image: 'catalog/bern/01', scene: 'terrace/bern-v4',
    pieces: [{ id: 'bern-dining-armchair', name: 'Bern Dining Armchair', ptName: 'Cadeira de jantar Bern com braços', thumbnail: '/product-images/list-covers/bern-dining-armchair-v2.webp' }],
  },
  {
    id: 'bella-reclining-dining-set', name: 'Bella Reclining Dining Set', ptName: 'Conjunto de jantar Bella com cadeiras reclináveis',
    collection: 'Bella Reclining', ptCollection: 'Bella reclinável',
    image: 'catalog/bella-reclining-dining-set/01', scene: 'terrace/bella-reclining-dining-set', pieces: [],
  },
  {
    id: 'local-product-7bd1a805d19d', name: 'Laguna Dining Table & Reno Chairs', ptName: 'Mesa de jantar Laguna e cadeiras Reno',
    collection: 'Laguna & Reno', image: 'catalogue-photos/laguna-reno-1', scene: 'terrace/local-product-7bd1a805d19d-v3',
    pieces: [lagunaTable, { id: 'reno-dining-chair', name: 'Reno Dining Chair', ptName: 'Cadeira de jantar Reno' }],
  },
  {
    id: 'local-product-26644af809e8', name: 'Round Dining Table & Lisbon Armchairs', ptName: 'Mesa de jantar redonda e cadeiras com braços Lisbon',
    collection: 'Round table with Lisbon chairs', ptCollection: 'Mesa redonda com cadeiras Lisbon',
    image: 'catalogue-photos/lisbon-round-1', scene: 'terrace/round-dining-table-v2',
    pieces: [
      { id: 'round-dining-table', name: 'Round Dining Table', ptName: 'Mesa de jantar redonda', thumbnail: '/product-images/catalogue-photos/round-dining-table-1-v2.webp' },
      { ...lisbonChair, query: '?finish=charcoal-grey-grey', thumbnail: '/product-images/lisbon-chair/charcoal-grey-grey-2.webp' },
    ],
  },
].map(set => ({
  ...set,
  image: '/product-images/' + set.image + '.webp',
  scene: '/product-images/' + (set.scene || set.image) + '.webp',
  pieces: set.pieces.map(piece => ({ thumbnail: '/product-images/list-covers/' + piece.id + '.webp', ...piece })),
}))

// The bar table and its chairs are two pieces, and the page of the table shows them together.
export const renoBarSet = 'local-product-c014dbcbcb5b'

/** The sets that are no longer products. */
export const setsWithoutPage = new Set([...inspirationSets.map(({ id }) => id), renoBarSet])
