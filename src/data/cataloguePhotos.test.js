import { expect, it } from 'vitest'
import { catalogueAliases, catalogueRedirect } from './catalogueAliases'
import { cataloguePhotos } from './cataloguePhotos'
import { publicSearchProducts } from './productCatalog'
import { fabricFor } from '../utils/terrace'
import { productThumbnail } from '../utils/productThumbnail'

it('keeps one public product per listing and resolves old links to photographed options', () => {
  const active = new Map(publicSearchProducts.map(p => [p.id, p]))
  expect(catalogueAliases.size).toBe(9)
  for (const [old, target] of catalogueAliases) {
    expect(active.has(old)).toBe(false)
    const product = active.get(target.id)
    expect(product).toBeDefined()
    const url = new URL(catalogueRedirect(old, '?ref=old'), 'https://statusconcept.site')
    expect(url.pathname).toBe('/product/' + target.id)
    expect(url.searchParams.get('ref')).toBe('old')
    if (url.searchParams.has('finish')) expect(product.finishes.map(f => f.key)).toContain(url.searchParams.get('finish'))
    if (url.searchParams.has('fabric')) expect(product.photosByFabric[fabricFor(url.searchParams.get('fabric')).name]).toHaveLength(3)
  }
  for (const property of [p => p.name, productThumbnail]) {
    expect(new Set(publicSearchProducts.map(property)).size).toBe(active.size)
  }
})

it('uses the original catalogue shots for both cards and galleries', () => {
  const photos = []
  for (const [id, record] of cataloguePhotos) {
    const product = publicSearchProducts.find(p => p.id === id)
    expect(productThumbnail(product)).toBe(record.images[0])
    expect(product.originalPhotos).toBe(true)
    if (record.finishes) expect(record.finishes.flatMap(f => f.images)).toEqual(record.images)
    photos.push(...product.images)
  }
  expect(photos).toHaveLength(33)
  expect(new Set(photos).size).toBe(33)
})
