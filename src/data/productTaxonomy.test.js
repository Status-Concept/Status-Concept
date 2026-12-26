import { describe, expect, it } from 'vitest'
import { refineProductResults } from '../utils/productList'
import { allProducts } from './productCatalog.source'
import { publicSearchProducts, routableProducts } from './productCatalog'
import { demoProducts, demoProductIds } from './demoProducts'
import { MAX_DEMO_PRODUCTS } from '../config/contentLimits'
import { validateCatalogProducts } from './catalogValidation'
import { getProductFacets } from './productTaxonomy'
import { fixedFrames } from './fixedFrames'
import { productColourViews } from '../colour-preview/targets'
import { searchProducts } from '../utils/productSearch'

const isIn = (product, { category, type }) => {
  const facets = getProductFacets(product)
  return facets.category === category && (!type || facets.productType.includes(type))
}

describe('canonical product taxonomy', () => {
  it('separates standalone coffee and side tables without moving furniture sets', () => {
    for (const name of ['Conrad Side Table', 'Round Coffee Table']) {
      expect(getProductFacets({ name, category: 'dining' }).category).toBe('tables')
    }
    expect(getProductFacets({ name: 'Bella Sofa Set with Coffee Table', category: 'lounge' }).category).toBe('lounge')
    expect(getProductFacets({ name: 'Armchair with modular sofa side table', category: 'lounge', productType: ['sofa'] }).category).toBe('lounge')
    expect(isIn({ name: 'Conrad Side Table', category: 'dining' }, { category: 'tables', type: 'side-table' })).toBe(true)
    expect(isIn({ name: 'Conrad Side Table', category: 'dining' }, { category: 'dining' })).toBe(false)
  })

  it('includes dining chairs with arms in the dining chair filter only in that category', () => {
    expect(isIn({ name: 'Antalya Dining Armchair', category: 'dining' }, { category: 'dining', type: 'chair' })).toBe(true)
    expect(isIn({ name: 'Lounge Armchair', category: 'lounge' }, { category: 'dining', type: 'chair' })).toBe(false)
    expect(isIn({ name: 'Dining Armchair', category: 'dining', productType: ['armchair'] }, { category: 'dining', type: 'chair' })).toBe(true)
  })

  it('does not classify dining sets, detail shots or bar tables as individual dining seating', () => {
    expect(getProductFacets({ name: 'Laguna Dining Table + Reno Dining Armchiar', category: 'dining' }).productType).toEqual(['dining-set'])
    expect(getProductFacets({ name: 'Laguna Dining Table Wood Detail', category: 'dining' }).productType).toEqual(['detail'])
    expect(getProductFacets({ name: 'Bar Table Reno', category: 'dining' }).productType).toEqual(['bar-table'])
    expect(getProductFacets({ name: 'Reno Bar Table and Chairs', category: 'dining' }).productType).toEqual(['bar-table'])
    expect(getProductFacets({ name: 'Celia Living Armchair', category: 'dining' }).category).toBe('lounge')
  })

  it('validates the current catalogue without missing identity or image data', () => {
    const report = validateCatalogProducts(allProducts)
    expect(report.valid).toBe(true)
    expect(report.total).toBeGreaterThan(100)
  })

  it('uses structured facets instead of matching a type inside the product name', () => {
    const product = { id: 'woven-sofa', name: 'Armchair with modular sofa side table', category: 'lounge', productType: ['sofa'], images: ['/chair.webp'] }
    expect(isIn(product, { category: 'lounge', type: 'armchair' })).toBe(false)
    expect(isIn(product, { category: 'lounge', type: 'sofa' })).toBe(true)
  })

  it('normalizes kitchen source fields into the canonical shape', () => {
    const product = { id: 'kitchen-module', name: 'Teak BBQ Cabinet', category: 'kitchen', collection: 'teak', specs: { dimensions: '90 x 60 cm', material: 'Reclaimed teak and ceramic top' }, image: '/kitchen.webp' }
    const facets = getProductFacets(product)
    expect(facets.collection).toBe('teak')
    expect(facets.productType).toContain('bbq')
    expect(facets.materialFamilies).toEqual(expect.arrayContaining(['teak', 'ceramic']))
    expect(facets.dimensions).toHaveLength(1)
  })

  it('combines category, type and material filters', () => {
    const products = [
      { id: 'rope-chair', name: 'Chair', category: 'lounge', productType: ['armchair'], materialFamilies: ['rope'], images: ['/chair.webp'] },
      { id: 'alu-sofa', name: 'Sofa', category: 'lounge', productType: ['sofa'], materialFamilies: ['aluminium'], images: ['/sofa.webp'] },
    ]
    expect(products.filter((product) => isIn(product, { category: 'lounge', type: 'armchair', material: 'rope' })).map((item) => item.id)).toEqual(['rope-chair'])
  })

  it('searches approved facet values as well as the visible product copy', () => {
    const products = [{ id: 'rope-chair', name: 'Outdoor chair', category: 'lounge', productType: ['armchair'], materialFamilies: ['rope'], images: ['/chair.webp'] }]
    expect(searchProducts(products, 'corda').map((item) => item.id)).toEqual(['rope-chair'])
  })

  it('keeps the public catalogue on the earlier demonstration selection', () => {
    const counts = demoProducts.reduce((result, product) => {
      result[product.category] = (result[product.category] || 0) + 1
      return result
    }, {})

    Object.entries(counts).forEach(([category, count]) => {
      if (category === 'kitchen') return
      expect(count).toBeLessThanOrEqual(MAX_DEMO_PRODUCTS)
    })
    expect(counts.kitchen).toBeGreaterThan(0)
    expect(demoProductIds.size).toBe(demoProducts.length)
    expect(demoProducts.length).toBeLessThan(allProducts.length)
  })
})

describe('published products in their filters', () => {
  const facets = id => getProductFacets(routableProducts.find(product => product.id === id))
  const listed = (category, type) => refineProductResults(publicSearchProducts, { category, type, collection: '', subcategory: '' }).map(product => product.id)

  it('knows what the Bali loungers and the Bora Bora set are', () => {
    expect(facets('bali').productType).toContain('sun-lounger')
    // Two double loungers of the same kind are in the same filter.
    for (const id of ['bali-double-sun-lounger', 'gibraltar']) expect(facets(id).productType).toEqual(['sun-lounger', 'double'])
    expect(facets('bora-bora-slim').category).toBe('dining')
  })

  it('shows every sun lounger under a menu link', () => {
    const loungers = listed('sunlounger', 'lounger')
    const beds = listed('sunlounger', 'bed')
    expect(listed('sunlounger', '').filter(id => !loungers.includes(id) && !beds.includes(id))).toEqual([])
    for (const name of ['oxford', 'crete', 'antalya']) expect(beds.some(id => id.includes(name)), name).toBe(true)
    // The menu and older links use different words for the same filter.
    expect(listed('sunlounger', 'daybed')).toEqual(beds)
  })

  it.each(['dining', 'lounge', 'sunlounger', 'kitchen'])('gives every %s product a type', (category) => {
    expect(listed(category, '').filter(id => !facets(id).productType.length)).toEqual([])
  })

  it('puts each kitchen module under what it is for, not under the name of its maker', () => {
    const kitchens = publicSearchProducts.filter(({ category }) => category === 'kitchen')
    const named = type => kitchens.filter(product => getProductFacets(product).productType.includes(type)).map(product => product.name)
    expect(kitchens).not.toEqual([])
    expect(named('bbq').filter(name => !/burner|barbecue|bbq|sear|kamado/i.test(name))).toEqual([])
    expect(named('bbq').length).toBeLessThan(15)
    expect(named('fridge').filter(name => !/fridge/i.test(name))).toEqual([])
    expect(named('sink').filter(name => !/sink/i.test(name))).toEqual([])
    expect(named('corner').filter(name => !/corner/i.test(name))).toEqual([])
    expect(named('fridge').length && named('sink').length && named('corner').length && named('storage').length).toBeGreaterThan(0)
  })

  it('tells black stainless steel from plain, and does not read the screws of a parasol', () => {
    const steel = product => getProductFacets(product).materialFamilies.filter(value => value.includes('steel'))
    for (const product of publicSearchProducts) {
      if (product.category !== 'kitchen') expect(steel(product), product.id).toEqual([])
      else if (/stainless/i.test(product.name)) {
        expect(steel(product), product.name).toEqual([/black (solid )?stainless/i.test(product.name) ? 'black-stainless-steel' : 'stainless-steel'])
      }
    }
  })

  it('shows the armchairs, poufs and rope pieces that the photographs and texts have', () => {
    expect(listed('lounge', 'armchair')).toEqual(expect.arrayContaining(['luanda-2', 'manila', 'tokyo-lounge', 'versailles-lounge', 'bella-reclining-sofa-set']))
    expect(listed('lounge', 'pouf')).toEqual(expect.arrayContaining(['bali-lounge-2', 'seville', 'zagreb', 'cairo-sofa-set', 'sicily-chaise']))
    expect(facets('lisbon-dining-armchair').materialFamilies).toContain('rope')
    expect(facets('duna').materialFamilies).toEqual(['aluminium', 'upholstered'])
  })

  it('does not offer a frame colour where it changes nothing', () => {
    for (const id of fixedFrames) expect(productColourViews[id], id).toBeTruthy()
  })
})
