import { withoutInternal } from './internalFields'
import { isWithdrawn, routableProducts } from './productCatalog.source'
import { getProductFacets, sourceFacets } from './productTaxonomy'

// What visitors receive of each product. The build puts the result of this file in the site (scripts/public-data.mjs),
// so the catalogue it starts from is never sent.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const READ_FROM_NOTES = ['productType', 'materialFamilies']

function publicRecord(product) {
  const withdrawn = isWithdrawn(product.id)
  const shown = { ...withoutInternal(product, withdrawn), ...(withdrawn && { withdrawn }) }
  // The filters may have read the type or the material in those notes. Then the record says it itself.
  const facets = sourceFacets(product)
  const read = getProductFacets(shown)
  const record = { ...shown, ...Object.fromEntries(READ_FROM_NOTES.filter(name => !same(facets[name], read[name])).map(name => [name, facets[name]])) }
  const now = getProductFacets(record)
  const changed = ['category', 'subcategory', 'collection', 'collectionName', ...READ_FROM_NOTES].filter(name => !same(facets[name], now[name]))
  if (changed.length) throw new Error(`The public record of ${product.id} says something else about: ${changed.join(', ')}`)
  return record
}

export const productRecords = routableProducts.map(publicRecord)
