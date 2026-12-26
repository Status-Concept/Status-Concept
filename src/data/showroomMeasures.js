import { productFacts } from './productFacts.generated'

const hasMeasures = product => (product.dims || product.dimensions || []).some(row => ['l', 'w', 'd', 'h', 'sh'].some(side => row[side] && row[side] !== '-'))

/**
 * A product with what the showroom measured (docs/product-facts.csv): its size, where the catalogue gives none,
 * and for how many people it is. Without an answer nothing changes.
 */
export function withShowroomMeasures(product, facts = productFacts) {
  const fact = product && facts[product.id]
  const measuredSize = product?.finishes?.some(({ measuredAs }) => facts[measuredAs])
  if (!fact && !measuredSize) return product
  const { dims, seats } = fact || {}
  // A line without a piece is about the product itself, and the page writes the name of the product for it.
  const named = (rows, name) => rows.map(row => ({ ...row, piece: row.piece || name }))
  const measured = finish => {
    const own = facts[finish.measuredAs]
    return own ? { ...finish, ...(own.dims && { dims: named(own.dims, finish.captions[0]) }), ...(own.seats && { seats: own.seats }) } : finish
  }
  return {
    ...product,
    ...(dims && !hasMeasures(product) && { dims: named(dims, product.name) }),
    ...(seats && { seats }),
    ...(measuredSize && { finishes: product.finishes.map(measured) }),
  }
}
