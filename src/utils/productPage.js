import { wholeBrand } from '../data/furnitureBrands.js'
import { kitchenTitles } from '../data/kitchenTitles.js'
import { isInternalCode } from './productLabels.js'
import { shortTexts } from '../data/productTexts.js'
import { productDescription } from './siteMetadata.js'

export const productName = (product, pt) => (pt && product.ptName) || product.name

/** The name on a card and in a list: short, for the kitchens. */
export const productTitle = (product, pt) => kitchenTitles[product.id]?.[pt ? 1 : 0] || productName(product, pt)

// A parasol is called by its model alone, which says nothing in a list of search results.
const isParasol = product => product.id.startsWith('glatz-')

// "Manila Lounge Set" alone reads like furniture for indoors. The longer words come first: a title of up to 51 letters
// is shown whole in search results.
const OUTDOORS = [['Outdoor furniture', 'Outdoor'], ['Mobiliário de exterior', 'Exterior']]
// Their titles stay as they are, by decision of the shop.
const keepsItsTitle = product => product.category === 'kitchen' || product.id === 'berlin-sun-lounger' || /tahiti/i.test(product.name)

function outdoorTitle(product, pt) {
  const title = productTitle(product, pt)
  if (keepsItsTitle(product) || /outdoor|exterior/i.test(title)) return title
  const words = OUTDOORS[pt ? 1 : 0].find(words => `${title} · ${words}`.length <= 51)
  return words ? `${title} · ${words}` : title
}

/** The title of its page, for the browser tab and for search results. */
export const pageTitle = (product, pt) => isParasol(product)
  ? (pt ? `Guarda-sol Glatz ${productName(product, pt)}` : `Glatz ${productName(product, pt)} Parasol`)
  : outdoorTitle(product, pt)

// The text of a product in one language, or '' when only the other one exists.
export function productText(product, pt, ptTaglines) {
  const text = product.copy || shortTexts[product.id]
  return (text?.[pt ? 1 : 0] || (pt ? ptTaglines[product.id] : product.tagline || product.desc) || '').replace(/\s+/g, ' ').trim()
}

export const productSummary = (product, pt, ptTaglines) => productDescription(productTitle(product, pt), pt, productText(product, pt, ptTaglines))

// Parasols and kitchens come from one maker each: the parasol addresses and the kitchen category say which.
const brandOf = product => isParasol(product) ? 'Glatz' : product.category === 'kitchen' ? 'Draco Grills' : wholeBrand(product)

/** What search engines read about a product. Only facts we have, and never a price. */
export function productSchema(product, pt, { url, image, ptTaglines }) {
  const brand = brandOf(product)
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: productName(product, pt), url,
    sku: product.sku && !isInternalCode(product.sku) ? product.sku : undefined, image,
    description: productText(product, pt, ptTaglines) || undefined,
    brand: brand && { '@type': 'Brand', name: brand },
  }
}
