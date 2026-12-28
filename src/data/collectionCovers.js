import { floridaProductById } from './floridaCollection'
import { terraceScene } from './terraceScenes'

// One picture of the whole collection, for the collection cards and for search.
// Collection covers share one 16:9 white frame, so every collection shows at the same scale.
const cover = name => `/product-images/collection-covers/${name}.webp`

export const collectionCovers = new Map([
  ['bali', cover('bali')],
  ['florida', floridaProductById.get('florida-dining').img],
  ['sicily', cover('sicily-v3')],
  ['luanda', cover('luanda')],
  ['bella', '/product-images/catalogue-white/L05-v2.webp'],
  ['berlin', cover('berlin-v2')],
  ['antigua', cover('antigua-v2')],
  ['oxford', cover('oxford')],
])

// The setting a collection card shows under the pointer, in the colours of its white picture.
// The others show the one of their first piece.
export const collectionScenes = new Map([
  ['bali', '/product-images/terrace/collection-bali.webp'],
  ['sicily', terraceScene('sicily-modular-set')],
  ['luanda', terraceScene('local-product-0b480251a4ef')],
  ['berlin', '/product-images/terrace/collection-berlin.webp'],
  ['antigua', terraceScene('antigua-xl-lounge')],
  ['oxford', terraceScene('oxford-modular-sofa')],
])
