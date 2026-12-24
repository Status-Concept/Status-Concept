import { withoutInternal } from './internalFields'
import { pageProduct, retiredCollections } from './productPages.source'
import { productRecords } from './publicCatalogue'

// What the page of a product says beyond its record in the lists. Like publicCatalogue.js, only its result is sent.

function sheet(record) {
  const page = withoutInternal(pageProduct(record.id), record.withdrawn)
  const fields = [...new Set([...Object.keys(record), ...Object.keys(page)])]
    .filter(field => field !== 'withdrawn' && JSON.stringify(record[field]) !== JSON.stringify(page[field]))
  return Object.fromEntries(fields.map(field => [field, page[field]]))
}

export const productSheets = Object.fromEntries(productRecords.map(record => [record.id, sheet(record)]))

export const retiredPaths = Object.fromEntries(retiredCollections.flatMap(([ids, path]) => [...ids].map(id => [id, path])))
