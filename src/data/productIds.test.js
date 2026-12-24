import { expect, it } from 'vitest'
import { cataloguePhotos } from './cataloguePhotos'
import { minimalProductHeroes } from './minimalProductHeroes.generated'
import { noImageProducts } from './productImageStatus'
import { productIdsInUse } from './productIdsInUse'
import { productThumbnails } from './productThumbnails.generated'

// What stays here is downloaded by every visitor.
it.each([
  ['hover pictures', Object.keys(minimalProductHeroes)],
  ['list pictures', Object.keys(productThumbnails)],
  ['products without a white picture', [...noImageProducts]],
  ['catalogue photographs', [...cataloguePhotos.keys()]],
])('lists only products that a page opens: %s', (_, ids) => {
  const inUse = productIdsInUse()
  expect(ids.length).toBeGreaterThan(0)
  expect(ids.filter(id => !inUse.has(id)), 'run node scripts/prune-product-lists.mjs').toEqual([])
})
