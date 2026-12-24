import { describe, expect, it } from 'vitest'
import { findProductCollectionMatch, normalizeSearchText, popularSearches, searchProducts } from './productSearch'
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
    // One set and two modules more: the collection page shows the set as its three modules.
    expect(findProductCollectionMatch(publicSearchProducts, 'sicily')).toMatchObject({
      key: 'sicily',
      name: 'Sicily',
      count: 4,
      path: '/products?cat=lounge&collection=sicily',
    })
    expect(findProductCollectionMatch(publicSearchProducts, 'sicily collection')?.key).toBe('sicily')
    // A single piece is not a collection.
    expect(findProductCollectionMatch(products, 'bermuda')).toBeNull()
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
    expect(searchProducts(publicSearchProducts, 'day bed')[0].name).toMatch(/daybed/i)
    expect(ids('sicily')[0]).toContain('sicily')
  })

  // The words of the menus, of the site and of whoever visits it, with the fewest products each must find.
  it.each([
    ['rope', 4], ['corda', 4], ['cordas', 4], ['Dining Sets', 12], ['dining set', 12], ['conjunto de jantar', 12],
    ['outdoor furniture', 60], ['mobiliário', 60], ['mobiliário de exterior', 60], ['refeições', 15],
    ['soluções de sombra', 5], ['Shade Solutions', 5], ['pergola', 5], ['toldo', 5],
    ['cadeiras altas', 2], ['mesas altas', 3], ['stool', 2], ['coffee table', 1], ['mesas de centro', 1], ['mesas de apoio', 2],
    ['sunbed', 10], ['Sun Loungers & Day Beds', 14], ['Sun Loungers & Daybeds', 14], ['Espreguiçadeiras e daybeds', 14], ['Espreguiçadeiras e camas de exterior', 14], ['chaise longue', 1], ['mesa redonda', 2], ['round table', 2],
    ['tecido', 20], ['estofado', 20], ['cozinhas exteriores', 50], ['frigoríficos', 13], ['lava-loiças', 4], ['ABA09.0002', 1], ['PW1', 1],
  ])('finds products for "%s"', (query, least) => {
    expect(ids(query).length).toBeGreaterThanOrEqual(least)
  })

  it('finds the same products in both languages for the searches it offers', () => {
    popularSearches.en.forEach((query, index) => {
      expect(ids(query).length).toBeGreaterThan(0)
      expect([...ids(popularSearches.pt[index])].sort()).toEqual([...ids(query)].sort())
    })
  })

  it('does not find a word inside another word', () => {
    // "round" is in "around" and "cadeira" in "espreguiçadeira".
    expect(searchProducts(publicSearchProducts, 'round table').some(({ category }) => category === 'shade')).toBe(false)
    expect(ids('cadeira')).not.toContain('bali')
  })

  it.each(['wicker', 'xyzxyz', 'sofa xyzxyz', 'tekk'])('finds nothing for "%s"', (query) => {
    expect(ids(query)).toEqual([])
  })
})
