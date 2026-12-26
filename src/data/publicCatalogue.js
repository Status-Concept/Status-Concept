import { fabrics } from './fabrics'
import { withoutInternal } from './internalFields'
import { setsWithoutPage } from './inspirationSets'
import { confirmed } from './kitchenDetails'
import { isWithdrawn, routableProducts } from './productCatalog.source'
import { getProductFacets, sourceFacets } from './productTaxonomy'
import { productFacts } from './productFacts.generated'
import { fabricStudies, productColourViews } from '../colour-preview/targets'
import { parseDimensions } from '../utils/parseDimensions'

// What visitors receive of each product. The build puts the result of this file in the site (scripts/public-data.mjs),
// so the catalogue it starts from is never sent.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const READ_FROM_NOTES = ['productType', 'materialFamilies']

// Whoever makes the fabrics that the page of a product shows. Visitors search for that name.
// The materials of a piece come first: one listed in another fabric does not answer to it.
const makerOf = new Map(fabrics.map(({ name, manufacturer }) => [name, manufacturer]))
const listedWithout = (maker, materials = []) => materials.some(text => /fabric|textilene/i.test(text)) && !materials.some(text => text.includes(maker))
const pictured = ({ id, photosByFabric, photographedFabric, photoFabrics }) => (productColourViews[id] || fabricStudies[id] ? makerOf.get('Lead Chine')
  : [...Object.keys(photosByFabric || {}), photographedFabric, ...(photoFabrics || [])].map(name => makerOf.get(name)).find(Boolean))
const fabricMaker = product => {
  const maker = pictured(product)
  return maker && !listedWithout(maker, product.materials) ? maker : undefined
}

// How wide a kitchen module is, in centimetres. For some the supplier only measured the worktop.
function widthOf({ id, category, specs }) {
  if (category !== 'kitchen') return null
  const text = confirmed.get(id)?.dimensions || specs?.dimensions
  const side = parseDimensions(text)?.w
  if (!side) return null
  if (!/^[\d.]+cm$/.test(side)) throw new Error(`The width of ${id} is not in centimetres: ${side}`)
  return { width: parseFloat(side), ...(/work-surface/i.test(text) && { worktopOnly: true }) }
}

// An old link to a product we no longer offer needs its name and where to look for another.
const withdrawnRecord = product => ({
  id: product.id, name: product.name, ...(product.ptName && { ptName: product.ptName }), category: sourceFacets(product).category, withdrawn: true,
})

function publicRecord(product) {
  if (isWithdrawn(product.id)) return withdrawnRecord(product)
  const maker = fabricMaker(product)
  const shown = { ...withoutInternal(product), ...widthOf(product), ...(maker && { fabricMaker: maker }), ...(productFacts[product.id]?.seats && { seats: productFacts[product.id].seats }) }
  // The filters may have read the type or the material in those notes. Then the record says it itself.
  const facets = sourceFacets(product)
  const read = getProductFacets(shown)
  const record = { ...shown, ...Object.fromEntries(READ_FROM_NOTES.filter(name => !same(facets[name], read[name])).map(name => [name, facets[name]])) }
  const now = getProductFacets(record)
  const changed = ['category', 'subcategory', 'collection', 'collectionName', ...READ_FROM_NOTES].filter(name => !same(facets[name], now[name]))
  if (changed.length) throw new Error(`The public record of ${product.id} says something else about: ${changed.join(', ')}`)
  // A set that is only shown on Inspiration. My Terrace keeps the ones that were saved.
  return setsWithoutPage.has(product.id) ? { ...record, onInspiration: true } : record
}

export const productRecords = routableProducts.map(publicRecord)
