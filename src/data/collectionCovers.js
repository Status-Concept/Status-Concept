import { floridaProductById } from './floridaCollection'

// One picture of the whole collection, for the collection cards and for search.
// Collection covers share one 16:9 white frame, so every collection shows at the same scale.
const cover = name => `/product-images/collection-covers/${name}.webp`

export const collectionCovers = new Map([
  ['bali', cover('bali')],
  ['florida', floridaProductById.get('florida-dining').img],
  ['sicily', cover('sicily-v3')],
  ['luanda', cover('luanda')],
  ['berlin', cover('berlin-v2')],
  ['antigua', cover('antigua-v2')],
  ['oxford', cover('oxford')],
])
