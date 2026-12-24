import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { baliCollectionHero, baliProducts, retiredBaliProductIds } from './baliCollection'
import { allProducts } from './productCatalog.source'
import { publicSearchProducts } from './productCatalog'
import { refineProductResults, productHasImage } from '../utils/productList'
import { findProductCollectionMatch } from '../utils/productSearch'

describe('reference-based Bali collection', () => {
  it('uses a dedicated collection hero rather than a product hover photo', () => {
    expect(baliProducts.some((product) => product.heroImage === baliCollectionHero)).toBe(false)
    expect(existsSync(`public${baliCollectionHero}`)).toBe(true)
  })
  // The sofa end module came with its fabric, Taupe, as its family.
  const family = [...baliProducts.map((product) => product.id), 'local-product-e1b6a6b0bc6b']

  it('publishes the three referenced models and the sofa end module', () => {
    expect(baliProducts.map((product) => product.name)).toEqual([
      'Bali Lounge Armchair & Footstool', 'Bali Sun Lounger', 'Bali Double Sun Lounger',
    ])
    for (const [products, ids] of [[allProducts, family.slice(0, -1)], [publicSearchProducts, family]]) {
      expect(products.filter((product) => product.collectionName === 'Bali').map((product) => product.id).sort())
        .toEqual([...ids].sort())
      expect(products.some((product) => retiredBaliProductIds.has(product.id))).toBe(false)
    }
  })

  it('shows the whole family from the existing Bali collection link without misclassifying loungers', () => {
    const results = refineProductResults(publicSearchProducts, { category: 'lounge', collection: 'bali' })
    expect(results.map((product) => product.id).sort()).toEqual([...family].sort())
    expect(baliProducts.filter((product) => product.category === 'sunlounger')).toHaveLength(2)
    expect(refineProductResults(baliProducts, { category: 'lounge' })).toHaveLength(1)
    expect(findProductCollectionMatch(publicSearchProducts, 'Bali')).toMatchObject({ count: 4 })
  })

  it('uses a separate studio and minimal-background image for each model, with responsive files', () => {
    expect(new Set(baliProducts.map((product) => product.img)).size).toBe(baliProducts.length)
    expect(new Set(baliProducts.map((product) => product.heroImage)).size).toBe(baliProducts.length)
    for (const product of baliProducts) {
      expect(productHasImage(product)).toBe(true)
      expect(product.images).toEqual([product.img])
      expect(product.hoverOnly).toBe(true)
      for (const image of [product.img, product.heroImage]) {
        expect(image).toContain('/product-images/bali-reference-v2/')
        for (const suffix of ['', '-w400', '-w800']) {
          expect(existsSync(`public${image.replace(/\.webp$/, `${suffix}.webp`)}`), image + suffix).toBe(true)
        }
      }
    }
  })
})
