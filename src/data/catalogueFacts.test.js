import { expect, it } from 'vitest'
import { FURNITURE_PIECES } from './catalogueFacts'
import { publicSearchProducts } from './productCatalog'

it('quotes the number of furniture pieces in the catalogue', () => {
  expect(FURNITURE_PIECES).toBe(publicSearchProducts.filter(({ category }) => !['kitchen', 'shade'].includes(category)).length)
})
