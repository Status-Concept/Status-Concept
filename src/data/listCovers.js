import { studioLayers } from './studioLayers.js'

// Lists show every piece at the same size. These products have a wide or tall main photograph in which the
// piece looks much smaller than its neighbours, so lists and share pictures use a closer crop of it:
// public/product-images/list-covers/<product id>.webp. Product pages keep the whole photograph.
const cropped = new Set([
  'antalya-daybed', 'antigua-xl-lounge', 'bali', 'bali-lounge-2', 'bella-reclining-dining-set',
  'berlin-armchair', 'berlin-coffee-table', 'berlin-side-table', 'berlin-sun-lounger', 'bern', 'bora-bora-slim', 'conrad', 'corsica', 'crete-lounger', 'gibraltar',
  'glatz-alu-smart', 'glatz-alu-twist', 'glatz-castello-pro', 'glatz-palazzo-noblesse', 'glatz-sombrano-s-plus',
  'laguna-dining-set', 'lisbon-dining-armchair', 'lisbon-dining-table-lisbon-armchair', 'luanda', 'luanda-2', 'manila', 'maui', 'oxford', 'oxford-2', 'oxford-modular-sofa', 'panama-sun-lounger',
  'side-table-tray', 'snooze-emu', 'tahiti', 'tahiti-2', 'zagreb', 'zanzibar-dinning',
  'local-product-2c87b088d9e8', 'local-product-3bc4a92b4f03', 'local-product-79d24eb70f26',
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune', 'local-product-curated-celia-living-armchair-artie-ivory-white-dune',
  // The coffee and side tables, all at one size and with the long side to the right.
  'bari-firepit-coffee-table', 'bora-bora-coffee-table', 'conrad-side-table', 'cuba-side-table', 'santorini-coffee-table', 'tokyo-coffee-table', 'u-shaped-side-table',
  // The dining chairs, all at one size and turned the same way.
  'bella-dining-armchair', 'bern-dining-armchair', 'laguna-dining-chair', 'miami-dining-chair', 'orlando-dining-armchair', 'reno-dining-chair', 'zanzibar-dining-armchair',
])
// Corrected crops take a new name so cached copies are not shown.
// The bar tables are the only tables shown with their chairs on white: both sets are seen from the same side.
const revised = new Set(['antalya-daybed', 'antigua-xl-lounge', 'bali-lounge-2', 'berlin-coffee-table', 'berlin-side-table', 'bern-dining-armchair', 'crete-lounger', 'lisbon-dining-armchair', 'luanda-2', 'local-product-3bc4a92b4f03', 'maui', 'oxford', 'panama-sun-lounger', 'snooze-emu'])
const redone = { bali: '-v3', 'bora-bora-slim': '-v3', corsica: '-v5', 'local-product-2c87b088d9e8': '-v3', 'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': '-v3' }
// These pages open on the photograph used for the fabrics. Its colours and number of pieces are the ones to show in lists.
const opensOnFabricPhoto = new Set(['bali', 'bali-lounge-2', 'crete-lounger'])

// The Sicily set's own first photograph is a single module: lists show the whole set, as its collection card does.
const sicilySet = '/product-images/collection-covers/sicily-v3.webp'

export const listCover = id => cropped.has(id) ? '/product-images/list-covers/' + id + (redone[id] || (revised.has(id) ? '-v2' : '')) + '.webp'
  : id === 'sicily-modular-set' ? sicilySet : undefined

// The picture for search engines, which need a public address: some main photographs are bundled assets.
// It is the one the product page shows. The build lays every cut-out on white under this address.
export const publicPhoto = product => {
  const path = [opensOnFabricPhoto.has(product.id) && listCover(product.id), product.img, listCover(product.id)].find(path => /^\/(?:product-images|photography)\//.test(path))
  const cutOut = studioLayers[path] ? studioLayers[path] + '.webp' : path?.split('/product-images/studio/')[1]
  return cutOut ? '/product-images/catalogue-opaque/' + cutOut : path
}
