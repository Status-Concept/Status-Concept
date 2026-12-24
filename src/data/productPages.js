import { catalogueRedirect } from './catalogueAliases'
import { productSheets, retiredPaths } from './productSheets'
import { productRecords } from './publicCatalogue'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'

const records = new Map(productRecords.map(record => [record.id, record]))

/** An old link to a product we no longer offer still opens its page, without the buttons to ask for it. */
export const isWithdrawn = id => Boolean(records.get(id)?.withdrawn)

/** Where an older address of a product goes now, or null when the address is the one in use. */
export function movedProduct(slug, search = '') {
  const id = productIdFromSlug(slug)
  return catalogueRedirect(id, search)
    || (Object.hasOwn(retiredPaths, id) ? retiredPaths[id] : null)
    || (productSlug(id) !== slug ? '/product/' + id + search : null)
}

/** Everything the page of a product shows, or undefined when there is no such product. */
export function pageProduct(id) {
  const record = records.get(id)
  return record && { ...record, ...(record.desc && { tagline: record.tagline || record.desc }), ...productSheets[id] }
}
