// Small functions about a product that the search, the lists and the suggestions share.
// The search is on every page, so nothing here may import the lists.

export const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const productRoute = product => product.route || `/product/${product.id || slug(product.name)}`

export const productCount = (count, pt) => `${count} ${pt ? (count === 1 ? 'produto' : 'produtos') : (count === 1 ? 'product' : 'products')}`
