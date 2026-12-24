import { expandProductCollection } from '../pages/status-concept-products'
import { publicSearchProducts, routableProducts } from './productCatalog'

// Every product that some page still opens, retired ones with a working link included. Only the tests and
// scripts/prune-product-lists.mjs use this.
export const productIdsInUse = () => new Set(
  [...expandProductCollection(expandProductCollection(routableProducts, 'sicily'), 'bermuda'), ...publicSearchProducts].map(({ id }) => id))

export const prunedLists = ['minimalProductHeroes.generated.js', 'productThumbnails.generated.js', 'productImageStatus.js']
