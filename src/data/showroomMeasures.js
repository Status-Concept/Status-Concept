import { productFacts } from './productFacts.generated'

const hasMeasures = product => (product.dims || product.dimensions || []).some(row => ['l', 'w', 'd', 'h', 'sh'].some(side => row[side] && row[side] !== '-'))

/**
 * A product with what the showroom measured (docs/product-facts.csv): its size, where the catalogue gives none,
 * and for how many people it is. Without an answer nothing changes.
 */
export function withShowroomMeasures(product, facts = productFacts) {
  const fact = product && facts[product.id]
  if (!fact) return product
  const { dims, seats } = fact
  return {
    ...product,
    // A line without a piece is about the product itself, and the page writes the name of the product for it.
    ...(dims && !hasMeasures(product) && { dims: dims.map(row => ({ ...row, piece: row.piece || product.name })) }),
    ...(seats && { seats }),
  }
}
