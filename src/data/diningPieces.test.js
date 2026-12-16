import { describe, expect, it } from 'vitest'
import { diningPieces, separateDining } from './diningPieces'
import { getProductFacets } from './productTaxonomy'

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
    const [white, chair] = diningPieces('local-product-694810e0af53')
    const [dark, teak] = diningPieces('local-product-4a1b5ebc7ca3')
    const [table, woven] = diningPieces('local-product-c014dbcbcb5b')
    const [, lisbon] = diningPieces('local-product-26644af809e8')
    for (const photo of [dark, teak, chair, table, lisbon]) {
      expect(photo.originalPhotos).toBe(true)
      expect(photo.img).toContain('/catalogue-photos/')
    }
    expect(teak.img).toContain('charcoal-permateak')
    expect(chair.img).toContain('white-1')
    for (const illustration of [white, woven]) {
      expect(illustration.originalPhotos).toBe(false)
      expect(illustration.img).toMatch(/-v2\.webp$/)
    }
  })

  it('separates high tables and bar chairs even if the collection mentions both', () => {
    const pieces = separateDining([{ id: 'local-product-4a1b5ebc7ca3', collectionName: 'Oporto Bar Table and Chairs' }])
    expect(pieces.map(p => getProductFacets(p).productType)).toEqual([['bar-table'], ['bar-stool']])
  })
})
