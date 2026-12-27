import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets } from '../data/productTaxonomy'
import { fabricVariants } from './collectionFabrics'
import { collectionGroups } from './productList'

// Use the same family membership and ordering as the catalogue, including cross-category
// pieces. A module is catalogued under its set, even when opened by a direct link.
const collections = new Map()
export function detailCollection(product) {
  const id = product?.setId || product?.id
  if (collections.has(id)) return collections.get(id)
  const record = publicSearchProducts.find(item => item.id === id)
  if (!record) return []
  const groups = collectionGroups(publicSearchProducts, getProductFacets(record).category)
  const pieces = groups.find(group => group.pieces.some(item => (item.setId || item.id) === id))?.pieces
  const strip = pieces?.length > 1 && pieces.some(item => fabricVariants(item).length > 1) ? pieces : []
  collections.set(id, strip)
  return strip
}
