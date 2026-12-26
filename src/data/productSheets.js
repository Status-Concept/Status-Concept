import { withoutInternal } from './internalFields'
import { pageProduct, retiredCollections } from './productPages.source'
import { productRecords } from './publicCatalogue'
import { relatedProducts } from '../utils/relatedProducts'

// Fields of the lists alone.
const LISTS_ONLY = ['fabricMaker', 'width', 'worktopOnly']

// What the page of a product says beyond its record in the lists. Like publicCatalogue.js, only its result is sent.

function sheet(record) {
  // What we no longer offer only leads to the pieces that look like it.
  if (record.withdrawn) return { similar: relatedProducts(pageProduct(record.id)).slice(0, 6).map(({ id }) => id) }
  // Its address leads to Inspiration.
  if (record.onInspiration) return {}
  const page = withoutInternal(pageProduct(record.id))
  const fields = [...new Set([...Object.keys(record), ...Object.keys(page)])]
    // The page opens with the text the lists already have (productPages.js).
    .filter(field => !LISTS_ONLY.includes(field) && !(field === 'tagline' && page.tagline === (record.tagline || record.desc)))
    .filter(field => JSON.stringify(record[field]) !== JSON.stringify(page[field]))
  return Object.fromEntries(fields.map(field => [field, page[field]]))
}

export const productSheets = Object.fromEntries(productRecords.map(record => [record.id, sheet(record)]))

export const retiredPaths = Object.fromEntries(retiredCollections.flatMap(([ids, path]) => [...ids].map(id => [id, path])))
