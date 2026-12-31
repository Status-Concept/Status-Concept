import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { catalogueRedirect } from './catalogueAliases'
import { isIllustration } from './illustratedPhotos'
import { diningPieces } from './diningPieces'
import { lisbonDining } from './lisbonDining'
import { publicSearchProducts } from './productCatalog'
import { pageProduct } from './productPages'
import { getProductFacets } from './productTaxonomy'
import { tableChoice } from './tableFinishes'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'

const offered = id => publicSearchProducts.find(product => product.id === id)

describe('dining pieces that were part of a set', () => {
  it('gives each one a page at a readable address that no other piece has', () => {
    expect(diningPieces.map(({ id }) => id)).toEqual(['bella-dining-table', 'bella-dining-armchair', 'laguna-dining-table', 'round-dining-table', 'reno-bar-chair', 'bora-bora-bar-chair'])
    for (const { id, copy } of diningPieces) {
      expect(publicSearchProducts.filter(product => product.id === id), id).toHaveLength(1)
      expect([productSlug(id), productIdFromSlug(id)]).toEqual([id, id])
      const page = pageProduct(id)
      expect(page.copy, id).toEqual(copy)
      for (const image of page.images) expect(existsSync('public' + image), image).toBe(true)
      // No measurement was published for them, so the page asks the visitor to ask.
      expect(page.dimensions || page.specs?.dimensions || page.sizeOptions, id).toBeUndefined()
      expect(page).not.toHaveProperty('sku')
    }
  })

  it('says which first pictures were drawn, and shows the photograph of the set after them', () => {
    for (const { id, images } of diningPieces) {
      const illustrated = isIllustration(offered(id).images[0])
      expect(illustrated, id).toBe(/^\/photography\/dining\/|\/table-laguna-|\/(?:round-dining-table-1|reno-bar-chair-lead-chine)-v2\.webp$/.test(images[0]))
      // The Laguna table has one picture, of the finish that is chosen.
      if (illustrated && images.length > 1) expect(images.find(image => !isIllustration(image)), id).toContain('/catalogue-photos/')
    }
    expect(offered('reno-bar-chair').originalPhotos).toBe(true)
  })

  it('names the pieces in both languages and shows the table as its page opens', () => {
    expect(diningPieces.map(({ name, ptName }) => [name, ptName])).toEqual([
      ['Bella Dining Table', 'Mesa de jantar Bella'], ['Bella Dining Armchair', 'Cadeira de jantar Bella com braços'],
      ['Laguna Dining Table', 'Mesa de jantar Laguna'], ['Round Dining Table', 'Mesa de jantar redonda'], ['Reno Bar Chair', 'Cadeira alta Reno'],
      ['Bora Bora Bar Chair', 'Cadeira alta Bora Bora'],
    ])
    // Alone: the photograph with the chairs shows them without the cushions of their backs.
    expect(offered('laguna-dining-table').images).toEqual([tableChoice('laguna-dining-table', new URLSearchParams()).image])
  })

  it('lists the Lisbon armchair once, and files the Reno chairs under Reno', () => {
    expect(publicSearchProducts.filter(piece => piece.name.startsWith('Lisbon Dining Armchair'))).toHaveLength(1)
    for (const id of ['reno-dining-chair', 'reno-bar-chair']) expect(offered(id).collectionName).toBe('Reno')
    expect(catalogueRedirect('local-product-26644af809e8', '?part=chair')).toBe('/product/lisbon-dining-armchair?finish=old-grey-grey-grey')
    expect(lisbonDining.finishes.map(finish => finish.key)).toContain('old-grey-grey-grey')
  })

  it('shows the Reno bar chair in Lead Chiné only, without the close-up of the table', () => {
    const { images, photographedFabric, fixedFinishes } = pageProduct('reno-bar-chair')
    // The chair alone comes first, in two views, then the four around the table.
    expect(images).toEqual([expect.stringContaining('reno-bar-chair-lead-chine-v2'), expect.stringContaining('reno-bar-chair-lead-chine.webp'), expect.stringContaining('study-local-product-c014dbcbcb5b-lead-chine')])
    expect([photographedFabric, fixedFinishes]).toEqual(['Lead Chine', true])
    // The page of its table shows the two together, from the side.
    expect(pageProduct('local-product-3bc4a92b4f03').images).toContain('/product-images/catalogue-photos/reno-bar-set-4-v2.webp')
  })

  it('separates tables, chairs, high tables and bar chairs', () => {
    const typeOf = id => getProductFacets(offered(id)).productType
    expect(['bella-dining-table', 'bella-dining-armchair', 'local-product-3bc4a92b4f03', 'reno-bar-chair', 'bora-bora-bar-chair'].map(typeOf)).toEqual([['table'], ['chair', 'armchair'], ['bar-table'], ['bar-stool'], ['bar-stool']])
  })
})
