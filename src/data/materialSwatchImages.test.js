import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { catalogProducts } from './catalogProducts'
import { materialSwatchImages, withoutMaterialSwatches } from './materialSwatchImages'

describe('material swatch images', () => {
  it('lists only catalogue files that exist', () => {
    for (const image of materialSwatchImages) {
      expect(fs.existsSync(`public${image}`), image).toBe(true)
    }
  })

  it('leaves product photographs and drops material samples', () => {
    const athens = catalogProducts.find(product => product.id === 'athens')
    expect(withoutMaterialSwatches(athens.images)).toEqual([
      '/product-images/catalog/athens/01.webp',
      '/product-images/catalog/athens/02.webp',
      '/product-images/catalog/athens/03.webp',
    ])
    expect(withoutMaterialSwatches(undefined)).toEqual([])
  })
})
