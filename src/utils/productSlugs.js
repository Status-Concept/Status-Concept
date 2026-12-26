// The address of a product is its id, except here: codes of the import, copies numbered -2, a misspelling and names
// of another kind of piece. Everything else keeps using the id, saved pieces and links included: withLang writes the
// address, and the old one still opens the product.
const SLUGS = {
  conrad: 'conrad-sun-lounger',
  'local-product-3bc4a92b4f03': 'reno-bar-table',
  'local-product-951bb7c63b93': 'bella-dining-table-armchairs',
  'local-product-7bd1a805d19d': 'laguna-dining-table-reno-armchairs',
  'local-product-2c87b088d9e8': 'lisbon-dining-table',
  'local-product-c014dbcbcb5b': 'reno-bar-table-chairs',
  'local-product-26644af809e8': 'round-dining-table-lisbon-armchairs',
  'local-product-e1b6a6b0bc6b': 'bali-sofa-end-module',
  'local-product-79d24eb70f26': 'luanda-aluminium-armchair',
  'local-product-0b480251a4ef': 'luanda-corner-sofa-nature-grey',
  'local-product-d4a5fba0f1ba': 'miami-lounge-set',
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': 'celia-dining-armchair',
  'local-product-curated-celia-living-armchair-artie-ivory-white-dune': 'celia-living-armchair',
  'bali-lounge-2': 'bali-lounge-armchair-footstool',
  'luanda-2': 'luanda-lounge-daybed',
  'oxford-2': 'oxford-lounge-set',
  'tahiti-2': 'tahiti-corner-sofa',
  'zanzibar-2': 'zanzibar-dining-set-teak-table',
  'zanzibar-dinning': 'zanzibar-dining-set-dark-table',
  'bella-reclining-sofa-set-dining-set': 'bella-two-seater-set-adjustable-table',
  'crete-lounger': 'crete-daybed',
  'snooze-emu': 'snooze-deck-chair',
}
const IDS = Object.fromEntries(Object.entries(SLUGS).map(([id, slug]) => [slug, id]))

const pick = (map, key) => (Object.hasOwn(map, key) ? map[key] : key)

/** The last part of the address of a product. */
export const productSlug = id => pick(SLUGS, id)

/** The product an address names, by its slug or by the id older links carry. */
export const productIdFromSlug = slug => pick(IDS, slug)

/** "/product/zanzibar-dinning" gives "/product/zanzibar-dining-set-dark-table". Other addresses stay as they are. */
export const productAddress = path => path.replace(/^\/product\/([^/]+)/, (_, id) => '/product/' + productSlug(id))
