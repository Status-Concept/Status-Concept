import { productSheets, retiredPaths } from './productSheets'
import { productRecords } from './publicCatalogue'

const records = new Map(productRecords.map(record => [record.id, record]))

/** An old link to a product we no longer offer still opens its page, without the buttons to ask for it. */
export const isWithdrawn = id => Boolean(records.get(id)?.withdrawn)

/** Where the links to the pieces of a retired collection go now. */
export const retiredCollectionPath = id => (Object.hasOwn(retiredPaths, id) ? retiredPaths[id] : null)

/** Everything the page of a product shows, or undefined when there is no such product. */
export function pageProduct(id) {
  const record = records.get(id)
  return record && { ...record, ...productSheets[id] }
}
