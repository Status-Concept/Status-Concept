import { fabrics } from './fabrics'
import { withoutInternal } from './internalFields'
import { isWithdrawn, routableProducts } from './productCatalog.source'
import { getProductFacets, sourceFacets } from './productTaxonomy'
import { fabricStudies, productColourViews } from '../colour-preview/targets'

// What visitors receive of each product. The build puts the result of this file in the site (scripts/public-data.mjs),
// so the catalogue it starts from is never sent.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const READ_FROM_NOTES = ['productType', 'materialFamilies']

// Whoever makes the fabrics that the page of a product shows. Visitors search for that name.
const makerOf = new Map(fabrics.map(({ name, manufacturer }) => [name, manufacturer]))
const fabricMaker = ({ id, photosByFabric, photographedFabric, photoFabrics }) => (productColourViews[id] || fabricStudies[id] ? makerOf.get('Lead Chine')
  : [...Object.keys(photosByFabric || {}), photographedFabric, ...(photoFabrics || [])].map(name => makerOf.get(name)).find(Boolean))

function publicRecord(product) {
  const withdrawn = isWithdrawn(product.id)
  const maker = fabricMaker(product)
  const shown = { ...withoutInternal(product, withdrawn), ...(maker && { fabricMaker: maker }), ...(withdrawn && { withdrawn }) }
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
