// Tables photographed with their chairs. They are not products: each piece has a page of its own and the
// whole table is shown on Inspiration, at #<address of the set>. The page draws from this file alone, so it does
// not load the catalogue; inspirationSets.test.js compares the names with it. A set whose pieces do not
// all have a page yet offers a proposal instead.
const lisbonTable = { id: 'local-product-2c87b088d9e8', name: 'Lisbon Dining Table', ptName: 'Mesa de jantar Lisbon' }
const lisbonChair = { id: 'lisbon-dining-armchair', name: 'Lisbon Dining Armchair', ptName: 'Cadeira de jantar Lisbon com braços' }
const lagunaTable = { id: 'laguna-dining-table', name: 'Laguna Dining Table', ptName: 'Mesa de jantar Laguna' }

export const inspirationSets = [
  {
    id: 'orland-dining-set', name: 'Florida Dining Table & Orlando Armchairs', ptName: 'Mesa de jantar Florida e cadeiras com braços Orlando',
    image: 'catalog/orland-dining-set/01',
    pieces: [
      { id: 'florida-dining', name: 'Florida Dining Table', ptName: 'Mesa de jantar Florida' },
      { id: 'orlando-dining-armchair', name: 'Orlando Dining Armchair', ptName: 'Cadeira de jantar Orlando com braços' },
    ],
  },
  {
    id: 'laguna-dining-set', name: 'Laguna Dining Set', ptName: 'Conjunto de jantar Laguna', image: 'catalog/laguna-dining-set/01',
    pieces: [lagunaTable, { id: 'laguna-dining-chair', name: 'Laguna Dining Chair', ptName: 'Cadeira de jantar Laguna' }],
  },
  {
    id: 'zanzibar-dinning', name: 'Lisbon Dining Table & Zanzibar Armchairs', ptName: 'Mesa de jantar Lisbon e cadeiras com braços Zanzibar',
    image: 'catalog/zanzibar-dinning/01',
    pieces: [lisbonTable, { id: 'zanzibar-dining-armchair', name: 'Zanzibar Dining Armchair', ptName: 'Cadeira de jantar Zanzibar com braços' }],
  },
  {
    id: 'bern', name: 'Bern Dining Set', ptName: 'Conjunto de jantar Bern', image: 'catalog/bern/01',
    pieces: [{ id: 'bern-dining-armchair', name: 'Bern Dining Armchair', ptName: 'Cadeira de jantar Bern com braços' }],
  },
  {
    id: 'bella-reclining-dining-set', name: 'Bella Reclining Dining Set', ptName: 'Conjunto de jantar Bella com cadeiras reclináveis',
    image: 'catalog/bella-reclining-dining-set/01', pieces: [],
  },
  {
    id: 'local-product-951bb7c63b93', name: 'Bella Dining Table & Armchairs', ptName: 'Mesa de jantar e cadeiras com braços Bella',
    image: 'catalogue-photos/bella-dining-1',
    pieces: [
      { id: 'bella-dining-table', name: 'Bella Dining Table', ptName: 'Mesa de jantar Bella' },
      { id: 'bella-dining-armchair', name: 'Bella Dining Armchair', ptName: 'Cadeira de jantar Bella com braços' },
    ],
  },
  {
    id: 'local-product-7bd1a805d19d', name: 'Laguna Dining Table & Reno Armchairs', ptName: 'Mesa de jantar Laguna e cadeiras com braços Reno',
    image: 'catalogue-photos/laguna-reno-1',
    pieces: [lagunaTable, { id: 'reno-dining-chair', name: 'Reno Dining Chair', ptName: 'Cadeira de jantar Reno' }],
  },
  {
    id: 'lisbon-dining-table-lisbon-armchair', name: 'Lisbon Dining Table & Armchairs', ptName: 'Mesa de jantar e cadeiras com braços Lisbon',
    image: 'terrace/lisbon-dining-table-lisbon-armchair', illustration: true, pieces: [lisbonTable, lisbonChair],
  },
  {
    id: 'local-product-26644af809e8', name: 'Round Dining Table & Lisbon Armchairs', ptName: 'Mesa de jantar redonda e cadeiras com braços Lisbon',
    image: 'catalogue-photos/lisbon-round-1',
    pieces: [
      { id: 'round-dining-table', name: 'Round Dining Table', ptName: 'Mesa de jantar redonda' },
      { ...lisbonChair, query: '?finish=old-grey-grey-grey' },
    ],
  },
].map(set => ({ ...set, image: '/product-images/' + set.image + '.webp' }))

// The bar table and its chairs are two pieces, and the page of the table shows them together.
export const renoBarSet = 'local-product-c014dbcbcb5b'

/** The sets that are no longer products. */
export const setsWithoutPage = new Set([...inspirationSets.map(({ id }) => id), renoBarSet])
