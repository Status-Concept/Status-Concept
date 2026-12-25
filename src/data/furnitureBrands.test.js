import { describe, expect, it } from 'vitest'
import { BRANDS, brandPieces, brandText, brandToConfirm, brandsOf, wholeBrand } from './furnitureBrands'
import { publicSearchProducts } from './productCatalog'
import { pageProduct } from './productPages'
import { getProductFacets } from './productTaxonomy'
import { separateDining } from './diningPieces'
import { expandProductCollection } from '../utils/productList'
import { searchProducts } from '../utils/productSearch'

const published = new Map(publicSearchProducts.map(product => [product.id, product]))
const facets = product => getProductFacets(product)
const furniture = publicSearchProducts.filter(product => !['shade', 'kitchen'].includes(facets(product).category))
const text = (id, pt) => brandText(published.get(id), pt)

describe('the brand of each piece of furniture', () => {
  it('gives every published piece a brand, or keeps it on the list of those still to confirm', () => {
    for (const product of furniture) {
      const names = brandsOf(product)
      if (names.length) for (const name of names) expect([...BRANDS, product.supplier]).toContain(name)
      else expect(brandToConfirm, product.id).toContain(product.id)
    }
    for (const id of brandToConfirm) expect(published.has(id), id).toBe(true)
  })

  it('calls anything with rope ABLE', () => {
    const withRope = furniture.filter(product => facets(product).materialFamilies.includes('rope'))
    expect(withRope.length).toBeGreaterThan(3)
    for (const { id } of withRope) expect(text(id), id).toEqual(['ABLE'])
    for (const id of ['duna', 'laguna-dining-set', 'orland-dining-set', 'lisbon-dining-armchair']) expect(text(id), id).toEqual(['ABLE'])
  })

  it('calls every table ABLE, also the ones of Berlin', () => {
    const tables = furniture.filter(product => facets(product).category === 'tables')
    expect(tables.map(({ id }) => id)).toEqual(expect.arrayContaining(['berlin-coffee-table', 'berlin-side-table', 'side-table-tray']))
    for (const { id } of tables) expect(text(id), id).toEqual(['ABLE'])
    for (const product of furniture) for (const { piece, brand } of brandPieces(product)) if (piece === 'table') expect(brand, product.id).toBe('ABLE')
  })

  it('calls upholstered furniture without rope DIVANO', () => {
    for (const id of ['berlin-three-seater', 'berlin-armchair', 'sicily-modular-set', 'antigua-canvas', 'tahiti', 'antalya-daybed']) expect(text(id), id).toEqual(['DIVANO'])
    for (const module of expandProductCollection(publicSearchProducts, 'sicily').filter(({ id }) => /^sicily-.*module/.test(id))) expect(brandsOf(module), module.id).toEqual(['DIVANO'])
  })

  it('names the brand of each piece of a mixed set, in both languages', () => {
    expect(text('berlin')).toEqual(['Seating: DIVANO', 'Table: ABLE'])
    expect(text('berlin', true)).toEqual(['Assentos: DIVANO', 'Mesa: ABLE'])
    expect(text('local-product-951bb7c63b93')).toEqual(['Table: ABLE', 'Chairs: DIVANO'])
    expect(text('local-product-951bb7c63b93', true)).toEqual(['Mesa: ABLE', 'Cadeiras: DIVANO'])
    expect(wholeBrand(published.get('berlin'))).toBeUndefined()
  })

  it('gives a dining piece shown on its own only its own brand', () => {
    const pieces = separateDining(publicSearchProducts).filter(({ parentId }) => parentId)
    expect(pieces.length).toBeGreaterThan(4)
    for (const piece of pieces) {
      expect(brandText(piece), piece.id).toEqual([piece.parentId === 'local-product-951bb7c63b93' && piece.part === 'chair' ? 'DIVANO' : 'ABLE'])
    }
  })

  it('does not guess the brand of the mesh pieces', () => {
    for (const id of ['corsica', 'maui', 'panama-sun-lounger']) expect(text(id), id).toEqual([])
    for (const id of ['bern', 'bella-reclining-dining-set']) expect(text(id), id).toEqual(['Table: ABLE'])
  })

  it('leaves parasols, kitchens and other makers under their own names', () => {
    for (const product of publicSearchProducts.filter(item => !furniture.includes(item))) expect(brandsOf(product), product.id).toEqual([])
    expect(text('snooze-emu')).toEqual(['Emu'])
  })

  it('keeps the maker of the fabric apart from the brand of the furniture', () => {
    expect(JSON.stringify(pageProduct('bali-lounge-2').materials)).toContain('Sunbrella')
    expect(text('bali-lounge-2')).toEqual(['DIVANO'])
  })
})

describe('searching by brand', () => {
  const idsFor = query => searchProducts(publicSearchProducts, query).map(({ id }) => id)

  it.each(BRANDS)('finds all of %s and nothing else', brand => {
    const all = publicSearchProducts.filter(product => brandsOf(product).includes(brand)).map(({ id }) => id).sort()
    for (const query of [brand, brand.toLowerCase(), 'marca ' + brand]) expect(idsFor(query).sort()).toEqual(all)
  })

  it('combines a brand with other words and does not confuse a table with ABLE', () => {
    expect(idsFor('berlin able')).toEqual(expect.arrayContaining(['berlin-coffee-table', 'berlin-side-table']))
    expect(idsFor('berlin able')).not.toContain('berlin-armchair')
    expect(idsFor('table')).not.toContain('lisbon-dining-armchair')
  })
})
