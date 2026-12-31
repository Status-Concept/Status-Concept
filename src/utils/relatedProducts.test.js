import { expect, it } from 'vitest'
import { publicSearchProducts } from '../data/productCatalog'
import { relatedProducts } from './relatedProducts'

// The page shows the first six.
const shown = product => relatedProducts(product).slice(0, 6)
const namesFor = id => shown(publicSearchProducts.find(product => product.id === id)).map(({ name }) => name)

it('suggests the most similar pieces first', () => {
  expect(namesFor('seville').slice(0, 2)).toEqual(['Zagreb Lounge Armchair & Footstool', 'Bali Lounge Armchair & Footstool'])
  expect(namesFor('zagreb').slice(0, 2)).toEqual(['Bali Lounge Armchair & Footstool', 'Seville Lounge Armchair & Footstool'])
  // Then the other armchairs, before the sets that happen to have one.
  for (const id of ['seville', 'zagreb']) expect(namesFor(id).filter(name => /Set\b/.test(name)).length).toBeLessThan(3)
  // A piece of the same collection comes before the other bar furniture.
  expect(namesFor('bora-bora-slim').slice(0, 3)).toEqual(['Bora Bora Bar Chair', 'Bora Bora Coffee Table', 'Reno Bar Table'])
  expect(namesFor('local-product-3bc4a92b4f03').slice(0, 2)).toEqual(['Reno Bar Chair', 'Reno Dining Chair'])
})

it('does not put the same pieces on every page', () => {
  const times = {}
  for (const product of publicSearchProducts.filter(({ category }) => category !== 'kitchen'))
    for (const { id } of shown(product)) times[id] = (times[id] || 0) + 1
  expect(Math.max(...Object.values(times))).toBeLessThan(16)
})

it('suggests a dining table and its own chair to each other first, and the sofa made of the Sicily modules', () => {
  expect(namesFor('bella-dining-armchair')[0]).toBe('Bella Dining Table')
  const table = publicSearchProducts.find(({ name }) => name === 'Bella Dining Table')
  expect(namesFor(table.id)[0]).toBe('Bella Dining Armchair')
  expect(namesFor('sicily-modular-set')).toContain('Sicily Modular Sofa with Ottoman')
})
