// Each product category has an address of its own, so search engines can list it.
export const CATEGORY_SLUGS = {
  lounge: 'lounge',
  dining: 'dining',
  tables: 'coffee-side-tables',
  sunlounger: 'sun-loungers',
  shade: 'shade',
  kitchen: 'outdoor-kitchens',
}

export const isListingPath = path => /^\/products(\/|$)/.test(path)

/** The category key of "/products/sun-loungers", or undefined. */
export const categoryFromPath = path => {
  const slug = path.replace(/\/$/, '').split('/products/')[1]
  return Object.keys(CATEGORY_SLUGS).find(key => CATEGORY_SLUGS[key] === slug)
}

/**
 * "/products" and "cat=lounge&type=sofa" give "/products/lounge" and "type=sofa".
 * A search keeps the category in the query: it is a filter there, not a page.
 */
export function categoryAddress(path, search) {
  const params = new URLSearchParams(search)
  const category = params.get('cat')
  if (path.replace(/\/$/, '') !== '/products' || params.has('q') || !Object.hasOwn(CATEGORY_SLUGS, category)) return [path, search]
  params.delete('cat')
  return ['/products/' + CATEGORY_SLUGS[category], params.toString()]
}
