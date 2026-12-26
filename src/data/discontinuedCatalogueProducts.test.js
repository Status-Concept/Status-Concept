import { expect, it } from 'vitest'
import { discontinuedCatalogueProductIds, withdrawnProductIds } from './discontinuedCatalogueProducts'
import { setsWithoutPage } from './inspirationSets'
import { publicSearchProducts, routableProducts } from './productCatalog'
import { isWithdrawnSet } from './productExclusions'

it('restores only the Florida table and permanently excludes the withdrawn rectangular set', () => {
  const active = new Set(publicSearchProducts.map(({ id }) => id))
  expect(new Set(routableProducts.map(({ id }) => id).filter(id => !active.has(id))))
    .toEqual(new Set([...withdrawnProductIds, ...setsWithoutPage]))
  expect(active.size).toBe(publicSearchProducts.length)
  for (const id of discontinuedCatalogueProductIds) expect(active.has(id), id).toBe(false)
  for (const id of [
    'duna', 'antigua-sofa-pair', 'antigua-xl-lounge', 'oxford-2', 'oxford-modular-sofa',
    'oxford', 'gibraltar', 'crete-lounger', 'local-product-d4a5fba0f1ba',
    'local-product-2c87b088d9e8',
  ]) expect(active.has(id), id).toBe(true)
  expect(active.has('florida-dining')).toBe(true)
  expect(routableProducts.some(isWithdrawnSet)).toBe(false)
  expect(isWithdrawnSet({ name: 'Mesa retangular e cadeiras com braços' })).toBe(true)
  expect(isWithdrawnSet({ name: 'Dining Set Chair IMG-20210805-WA0027' })).toBe(true)
})
