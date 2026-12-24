import { expect, it } from 'vitest'
import { catalogueAliases, catalogueRedirect } from './catalogueAliases'
import { approvedWhitePhoto } from './approvedWhitePhotos'
import { listCover } from './listCovers'
import { cataloguePhotos } from './cataloguePhotos'
import { publicSearchProducts } from './productCatalog'
import { fabricFor } from '../utils/terrace'
import { productThumbnail } from '../utils/productThumbnail'

it('keeps one public product per listing and resolves old links to photographed options', () => {
  const active = new Map(publicSearchProducts.map(p => [p.id, p]))
  expect(catalogueAliases.size).toBeGreaterThan(0)
  for (const [old, target] of catalogueAliases) {
    expect(active.has(old)).toBe(false)
    // Without a direct replacement the old link opens the list of the same kind of product.
    if (target.path) {
      expect(catalogueRedirect(old, '?ref=old')).toBe(target.path)
      continue
    }
    const product = active.get(target.id)
    expect(product).toBeDefined()
    const url = new URL(catalogueRedirect(old, '?ref=old'), 'https://statusconcept.site')
    expect(url.pathname).toBe('/product/' + target.id)
    expect(url.searchParams.get('ref')).toBe('old')
    if (url.searchParams.has('finish')) expect(product.finishes.map(f => f.key)).toContain(url.searchParams.get('finish'))
    if (url.searchParams.has('fabric')) expect(product.photosByFabric[fabricFor(url.searchParams.get('fabric')).name]?.length).toBeGreaterThan(0)
  }
  for (const property of [p => p.name, productThumbnail]) {
    expect(new Set(publicSearchProducts.map(property)).size).toBe(active.size)
  }
})

it('keeps the original galleries behind the approved catalogue covers', () => {
  const photos = []
  for (const [id, record] of cataloguePhotos) {
    const product = publicSearchProducts.find(p => p.id === id)
    expect(productThumbnail(product)).toBe(listCover(id) || approvedWhitePhoto(id) || record.images[0])
    expect(product.images).toEqual(record.images)
    expect(product.originalPhotos).toBe(true)
    if (record.finishes) expect(record.finishes.flatMap(f => f.images)).toEqual(record.images)
    photos.push(...product.images)
  }
  // A photograph belongs to one product. Only the close-up of the Reno top is in the bar set and in its table.
  const repeated = photos.filter((photo, index) => photos.indexOf(photo) !== index)
  expect(repeated.every(photo => photo.includes('reno-bar')), repeated.join()).toBe(true)
})
