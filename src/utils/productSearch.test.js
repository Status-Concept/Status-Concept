import { describe, expect, it } from 'vitest'
import { findProductCollectionMatch, normalizeSearchText, searchProducts } from './productSearch'
import { collectionCovers } from '../data/collectionCovers'
import { publicSearchProducts } from '../data/productCatalog'

const products = [
  {
    id: 'alu-smart',
    name: 'ALU-SMART',
    category: 'shade',
    collectionName: 'Aluminium Centre Pole Parasols',
    specs: [{ label: 'Frame', value: 'Anodised aluminium' }],
  },
  {
    id: 'sicily-sofa',
    name: 'Sicily Modular Sofa',
    category: 'lounge',
    collectionName: 'Sicily',
    description: 'A modular lounge system.',
  },
  {
    id: 'teak-kitchen',
    name: 'Carbon Line Kitchen',
    category: 'kitchen',
    materials: ['Natural teak', 'Ceramic top'],
    specs: { sku: 'DRAK-TEAK-01' },
  },
  {
    id: 'bermuda-divano',
    name: 'BERMUDA (Divano)',
    category: 'lounge',
    collection: 'bermuda',
    collectionName: 'BERMUDA',
    img: '/bermuda.webp',
  },
]

describe('product search', () => {
  it('normalizes accents and punctuation', () => {
    expect(normalizeSearchText('Chapéus de Sol & Alumínio')).toBe('chapeus de sol and aluminio')
  })

  it('supports Portuguese synonyms against English catalogue data', () => {
    expect(searchProducts(products, 'sofá')[0]?.id).toBe('sicily-sofa')
    expect(searchProducts(products, 'cozinha teca')[0]?.id).toBe('teak-kitchen')
  })

  it('searches deep specification values and SKUs', () => {
    expect(searchProducts(products, 'DRAK-TEAK-01')[0]?.id).toBe('teak-kitchen')
    expect(searchProducts(products, 'anodised')[0]?.id).toBe('alu-smart')
  })

  it('ranks an exact product name ahead of contextual matches', () => {
    const results = searchProducts([
      ...products,
      { id: 'secondary', name: 'Outdoor Chair', description: 'Works with the Sicily Modular Sofa' },
    ], 'Sicily Modular Sofa')
    expect(results[0]?.id).toBe('sicily-sofa')
  })

  it('resolves exact collection queries to the collection page and split-item count', () => {
    expect(findProductCollectionMatch(products, 'bermuda')).toMatchObject({
      key: 'bermuda',
      name: 'BERMUDA',
      count: 3,
      path: '/products?cat=lounge&collection=bermuda',
    })
    expect(findProductCollectionMatch(products, 'bermuda collection')?.key).toBe('bermuda')
  })

  it('shows the whole collection in the suggestion, as on the results page', () => {
    for (const key of ['bali', 'berlin', 'luanda', 'antigua', 'oxford', 'sicily'])
      expect(findProductCollectionMatch(publicSearchProducts, key)?.image, key).toBe(collectionCovers.get(key))
  })

  it('returns no results for an empty or unrelated query', () => {
    expect(searchProducts(products, '')).toEqual([])
    expect(searchProducts(products, 'volcanic glass sculpture')).toEqual([])
  })
})


describe('search on the published catalogue', () => {
  const ids = (query) => searchProducts(publicSearchProducts, query).map((product) => product.id)

  it.each([['puff', 'ottoman'], ['pouf', 'ottoman'], ['banco', 'stool'], ['sofá cinza', 'grey sofa'],
    ['manla', 'manila'], ['berlim', 'berlin'], ['loanda', 'luanda']])('finds the same products for "%s" and "%s"', (typed, meant) => {
    expect(ids(typed).length).toBeGreaterThan(0)
    expect(ids(typed)).toEqual(ids(meant))
  })

  it.each([['guarda-sol', 'parasol'], ['guarda sol', 'parasol'], ['guarda-sóis', 'parasol'], ['chapéu de sol', 'parasol'], ['sombrinha', 'parasol'],
    ['churrasqueira', 'barbecue'], ['churrasqueiras', 'barbecue'], ['cama de dia', 'daybed'], ['banco de bar', 'bar stool']])('finds the same products for the Portuguese "%s" and "%s"', (typed, meant) => {
    expect(ids(typed).length).toBeGreaterThan(0)
    expect([...ids(typed)].sort()).toEqual([...ids(meant)].sort())
  })

  it('keeps an exact name of several words first', () => {
    expect(searchProducts(publicSearchProducts, 'day bed')[0].name).toMatch(/day bed/i)
    expect(ids('sicily')[0]).toContain('sicily')
  })

  it.each(['corda', 'toldo', 'xyzxyz', 'sofa xyzxyz', 'tekk'])('finds nothing for "%s"', (query) => {
    expect(ids(query)).toEqual([])
  })
})
