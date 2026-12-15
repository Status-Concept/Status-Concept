import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { collectionOriginals } from './collectionOriginals'
import { publicSearchProducts } from './productCatalog'

it('links the supplied studio views to distinct public product pages', () => {
  expect(collectionOriginals).toHaveLength(15)
  const views = collectionOriginals.flatMap(p => p.images)
  expect(new Set(views).size).toBe(91)
  for (const product of collectionOriginals) {
    expect(publicSearchProducts.filter(p => p.id === product.id)).toEqual([product])
    expect(product.images[0]).toBe(product.img)
    expect(product.ptName).toBeTruthy()
    for (const path of product.images) {
      expect(existsSync('public' + path), path).toBe(true)
      if (path.includes('collection-originals') || path.includes('lisbon-chair')) {
        for (const width of [400,800]) expect(existsSync('public' + path.replace('.webp','-w'+width+'.webp')),path).toBe(true)
      }
    }
  }
})
