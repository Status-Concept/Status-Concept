import { existsSync } from 'node:fs'
import { test, expect } from 'vitest'
import { approvedExtraPhoto, approvedWhitePhoto, selectedCatalogueIds } from './approvedWhitePhotos'
import { publicSearchProducts } from './productCatalog'
import { discontinuedCatalogueProductIds } from './discontinuedCatalogueProducts'
import { productThumbnail } from '../utils/productThumbnail'
test('the verified white catalogue assets resolve without changing withdrawn variants or new IDs', () => {
  const byId = new Map(publicSearchProducts.map(product => [product.id, product]))
  expect(publicSearchProducts.length).toBe(byId.size)
  for (const id of selectedCatalogueIds) {
    expect(discontinuedCatalogueProductIds.has(id)).toBe(false)
    expect(byId.get(id)?.img).toBe(approvedWhitePhoto(id))
  }
  expect(byId.get('panama-sun-lounger')?.img).toBe(approvedWhitePhoto('panama-sun-lounger'))
  for (const id of ['macau-lounge', 'florida-dining-set', 'florida-dining-table-with-orlando-dining-armchairs', 'naples', 'bora-bora-bar-set', 'conrad']) {
    expect(byId.has(id)).toBe(false)
    expect(approvedWhitePhoto(id)).toBeUndefined()
  }
  expect(byId.get('local-product-4a1b5ebc7ca3')?.img).not.toBe(approvedWhitePhoto('oporto-bar'))
  expect(byId.get('local-product-951bb7c63b93')?.img).not.toBe(approvedWhitePhoto('bella-reclining-dining-set'))
  expect(byId.get('berlin-modular-sofa')?.img).not.toBe(approvedExtraPhoto('berlin-modular-sofa'))
  const assets = []
  for (const product of publicSearchProducts) {
    const path = approvedWhitePhoto(product.id) || approvedExtraPhoto(product.id)
    if (!path) continue
    if (approvedWhitePhoto(product.id)) expect(productThumbnail(product)).toBe(path)
    assets.push(path)
    for (const variant of [path, path.replace('.webp','-w400.webp'),path.replace('.webp','-w800.webp')])
      expect(existsSync('public' + variant), variant).toBe(true)
  }
  expect(assets).toHaveLength(45)
})
