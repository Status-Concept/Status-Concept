import { furnitureSizes } from './furnitureSizes'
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

/** Whether the size of a piece of furniture was measured: by the showroom, or in the list the owner approved. */
export const hasApprovedSize = (product, facts = productFacts) => Boolean(furnitureSizes[product.id] || facts[product.id]?.dims
  || product.finishes?.some(({ measuredAs }) => facts[measuredAs]?.dims))

/** The sizes of a piece of furniture in one of its finishes, the same on its page, in the comparison and in the search. */
export function measuredSizes(product, finish, facts = productFacts) {
  const measured = withShowroomMeasures({ ...product, dims: furnitureSizes[product.id] || [] }, facts)
  return measured.finishes?.find(({ key }) => key === finish)?.dims || measured.dims
}
