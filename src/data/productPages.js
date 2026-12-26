import { catalogueRedirect } from './catalogueAliases'
import { productSheets, retiredPaths } from './productSheets'
import { productRecords } from './publicCatalogue'
import { currentFrame } from './replacedFrames'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'

const records = new Map(productRecords.map(record => [record.id, record]))

// The query with today's finish, when it asks for a frame that was replaced.
function withCurrentFrame(id, search) {
  const params = new URLSearchParams(search)
  const frame = params.get('frame')
  if (currentFrame(id, frame) === frame) return search
  params.set('frame', currentFrame(id, frame))
  return '?' + params
}

/** Where an older address of a product goes now, or null when the address is the one in use. */
export function movedProduct(slug, search = '') {
  const id = productIdFromSlug(slug)
  const moved = catalogueRedirect(id, search)
  if (moved) {
    // What it moved to may have moved again.
    const [, next, rest] = moved.match(/^\/product\/([^?]+)(.*)$/) || []
    return (next && movedProduct(next, rest)) || moved
  }
  const query = withCurrentFrame(id, search)
  return (Object.hasOwn(retiredPaths, id) ? retiredPaths[id] : null)
    || (productSlug(id) !== slug || query !== search ? '/product/' + id + query : null)
}

/** Everything the page of a product shows, or undefined when there is no such product. */
export function pageProduct(id) {
  const record = records.get(id)
  return record && { ...record, ...(record.desc && { tagline: record.tagline || record.desc }), ...productSheets[id] }
}
