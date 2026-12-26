import { describe, expect, it } from 'vitest'
import { catalogueRedirect } from './catalogueAliases'
import { cataloguePhotos } from './cataloguePhotos'
import { diningPieces, photosOfPiece, separateDining } from './diningPieces'
import { lisbonDining } from './lisbonDining'
import { publicSearchProducts } from './productCatalog'
import { getProductFacets } from './productTaxonomy'
import { tableChoice } from './tableFinishes'

describe('dining catalogue', () => {
  it('links each view to its own component of the original set', () => {
    const id = 'local-product-951bb7c63b93'
    const [table, chair] = diningPieces(id)
    expect(table.route).toBe('/product/' + id + '?part=table')
    expect(chair.route).toBe('/product/' + id + '?part=chair')
    expect(table.img).not.toBe(chair.img)
    expect(chair.parentId).toBe(id)
    expect(chair).not.toHaveProperty('sku')
  })

  it('keeps existing individual photos ahead of equivalent AI illustrations', () => {
    const set = { id: 'local-product-c014dbcbcb5b' }
    const original = { id: 'local-product-3bc4a92b4f03' }
    expect(separateDining([set, original])).toEqual([expect.objectContaining({ part: 'chair' }), original])
    expect(separateDining([set])).toHaveLength(2)
  })

  it('distinguishes real catalogue views from illustrations by finish', () => {
    const [table] = diningPieces('local-product-c014dbcbcb5b')
    const [, woven] = diningPieces('local-product-7bd1a805d19d')
    const [, lisbon] = diningPieces('local-product-26644af809e8')
    for (const photo of [table, lisbon]) {
      expect(photo.originalPhotos).toBe(true)
      expect(photo.img).toContain('/catalogue-photos/')
    }
    expect(woven.originalPhotos).toBe(false)
    expect(woven.img).toMatch(/-v[23]\.webp$/)
  })

  it('names the chairs with armrests as the set does and shows the table as its page opens', () => {
    const names = id => diningPieces(id).map(piece => [piece.name, piece.ptName])
    expect(names('local-product-26644af809e8')).toEqual([['Round Dining Table', 'Mesa de jantar redonda'], ['Lisbon Dining Armchair · Old Grey', 'Cadeira de jantar Lisbon com braços · Old Grey']])
    expect(names('local-product-7bd1a805d19d')[1]).toEqual(['Reno Dining Armchair', 'Cadeira de jantar Reno com braços'])
    const id = 'local-product-7bd1a805d19d'
    expect(diningPieces(id)[0].img).toBe(tableChoice(id, new URLSearchParams('part=table')).image)
  })

  it('lists the Lisbon armchair once, and files the Reno chairs under Reno', () => {
    const pieces = separateDining(publicSearchProducts)
    expect(pieces.filter(piece => piece.name.startsWith('Lisbon Dining Armchair'))).toHaveLength(1)
    expect(pieces.find(piece => piece.name === 'Reno Dining Armchair').collectionName).toBe('Reno')
    expect(catalogueRedirect('local-product-26644af809e8', '?part=chair')).toBe('/product/lisbon-dining-armchair?finish=old-grey-grey-grey')
    expect(lisbonDining.finishes.map(finish => finish.key)).toContain('old-grey-grey-grey')
  })

  it('shows the Reno bar chair in Lead Chiné only, without the close-up of the table', () => {
    const [table, chair] = diningPieces('local-product-c014dbcbcb5b')
    const photos = cataloguePhotos.get('local-product-c014dbcbcb5b').images
    expect(photosOfPiece(table, photos)).toHaveLength(2)
    expect(photosOfPiece(chair, photos)).toEqual([chair.img])
    expect([chair.img, chair.photographedFabric]).toEqual([expect.stringContaining('lead-chine'), 'Lead Chine'])
  })

  it('separates high tables and bar chairs even if the collection mentions both', () => {
    const pieces = separateDining([{ id: 'local-product-c014dbcbcb5b', collectionName: 'Reno Bar Table and Chairs' }])
    expect(pieces.map(p => getProductFacets(p).productType)).toEqual([['bar-table'], ['bar-stool']])
  })
})
