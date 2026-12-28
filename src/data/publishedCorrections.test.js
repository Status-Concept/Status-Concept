import { isWithdrawnSet, isRattanProduct } from './productExclusions'
import { catalogueAliases } from './catalogueAliases'
import { cataloguePhotos } from './cataloguePhotos'
import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { allProducts, publishedCorrectionProducts } from './productCatalog.source'
import { publicSearchProducts, routableProducts } from './productCatalog'
import { routableProducts as source } from './productCatalog.source'
import { demoProductIds } from './demoProducts'
import { publishedCorrectionImages, publishedLocalProducts } from './publishedCorrections.generated'
import { minimalProductHeroes } from './minimalProductHeroes.generated'
import { retiredBaliProductIds } from './baliCollection'
import { retiredFloridaProductIds, floridaProductById } from './floridaCollection'
import { retiredBerlinProductIds, berlinProductById } from './berlinCollection'

describe('public correction release', () => {
  it('maps every hover product to an existing minimal photo and responsive variants', () => {
    const hoverProducts = source.filter((product) => product.heroImage && !product.curatedImages)
    expect(Object.keys(minimalProductHeroes).filter((id) => !isWithdrawnSet({ id }) && !catalogueAliases.has(id) && !source.some((product) => product.id === id && product.originalPhotos) && !retiredBaliProductIds.has(id) && !retiredFloridaProductIds.has(id) && !floridaProductById.has(id) && !retiredBerlinProductIds.has(id) && !berlinProductById.has(id)).sort()).toEqual(hoverProducts.map((product) => product.id).sort())
    for (const product of hoverProducts) {
      expect(product.heroImage, product.id).toBe(minimalProductHeroes[product.id])
      for (const suffix of ['', '-w400', '-w800']) {
        expect(existsSync(`public${product.heroImage.replace(/\.webp$/, `${suffix}.webp`)}`), `${product.id}${suffix}`).toBe(true)
      }
    }
  })
  it('provides existing primary and individual hover images for every studio product, including local records', () => {
    const onSite = new Set(publicSearchProducts.map(({ id }) => id))
    for (const product of source.filter((item) => onSite.has(item.id) && item.fit === 'contain' && !item.curatedImages)) {
      expect(existsSync(`public${product.img}`), product.id).toBe(true)
      expect(product.heroImage, product.id).toBe(minimalProductHeroes[product.id] || `/product-images/hero/${product.id}.webp`)
      expect(existsSync(`public${product.heroImage}`), product.id).toBe(true)
    }
  })
  it('maps every corrected image to one routable product', () => {
    const ids = Object.keys(publishedCorrectionImages)
    expect(ids.length).toBeGreaterThan(0)
    expect(publishedCorrectionProducts).toHaveLength(ids.filter((id) => !isWithdrawnSet({ id }) && !catalogueAliases.has(id) && !isRattanProduct({ id }) && !retiredBaliProductIds.has(id) && !retiredFloridaProductIds.has(id) && !retiredBerlinProductIds.has(id)).length)
    for (const id of ids) {
      if (isWithdrawnSet({ id }) || catalogueAliases.has(id) || isRattanProduct({ id }) || retiredBaliProductIds.has(id) || retiredFloridaProductIds.has(id) || retiredBerlinProductIds.has(id)) {
        expect(publishedCorrectionProducts.some((item) => item.id === id)).toBe(false)
        expect(publicSearchProducts.some((item) => item.id === id)).toBe(false)
        continue
      }
      const product = publishedCorrectionProducts.find((item) => item.id === id)
      expect(allProducts.filter((item) => item.id === id)).toHaveLength(1)
      expect(routableProducts.filter((item) => item.id === id)).toHaveLength(1)
      if (product?.originalPhotos) {
        if (product.id === 'macau-lounge') expect(product.images).toHaveLength(4)
        else expect(product.images).toEqual(cataloguePhotos.get(id).images)
        for (const image of product.images) {
          for (const suffix of ['', '-w400', '-w800']) {
            expect(existsSync(`public${image.replace(/\.webp$/, `${suffix}.webp`)}`)).toBe(true)
          }
        }
        continue
      }
      expect(product?.img).toBe(publishedCorrectionImages[id])
      expect(product?.images).toEqual([publishedCorrectionImages[id]])
      expect(product.img).toMatch(/^\/product-images\/corrections\/\d+-[a-z0-9-]+\.webp$/)
    }
  })

  it('excludes the rattan products from catalogue and public search', () => {
    const excluded = [
      'bonaire-able', 'monaco-side-table', 'pietra-dining-armchair',
      'pietra-dining-chair', 'st-tropez-high-side-table',
      'st-tropez-low-side-table', 'st-malo-swivel-daybed', 'st-malo-yacht-daybed',
    ]
    for (const id of excluded) {
      expect(allProducts.some((item) => item.id === id)).toBe(false)
      expect(publicSearchProducts.some((item) => item.id === id)).toBe(false)
      expect(demoProductIds.has(id)).toBe(false)
    }
    expect(allProducts.some(isRattanProduct)).toBe(false)
  })

  it('adds only minimal public fields for the formerly local-only product records', () => {
    expect(publishedLocalProducts.length).toBeGreaterThan(0)
    for (const product of publishedLocalProducts) {
      expect(Object.keys(product).sort()).toEqual([
        'category', 'categoryLabel', 'collection', 'collectionName', 'fit', 'id',
        'images', 'img', 'name', 'publishedCorrection',
      ])
      expect(product.name).toBeTruthy()
      expect(demoProductIds.has(product.id)).toBe(false)
      expect(JSON.stringify(product)).not.toMatch(/stockQuantity|\.catalog-private|selectionEvidence|sourceReference/)
    }
  })
})
