import { expect, it } from 'vitest'
import { familyName, familySlug } from './collectionNames'
import { separateDining } from './diningPieces'
import { publicSearchProducts } from './productCatalog'
import { refineProductResults } from '../pages/status-concept-products'

it.each([
  ['LUANDA', 'Luanda'], ['Athens Sun', 'Athens'], ['Bella Reclining', 'Bella'], ['Lisbon Dining', 'Lisbon'],
  ['Antalya Daybed', 'Antalya'], ['Zanzibar Dinning', 'Zanzibar'], ['Bora Bora', 'Bora Bora'], ['Aruba S', 'Aruba S'],
])('reads the family of %s as %s', (from, to) => {
  expect(familyName(from)).toBe(to)
})

it('gives every family of furniture one name, without the kind of piece', () => {
  const names = [...new Set(separateDining(publicSearchProducts)
    .filter(({ category }) => category !== 'kitchen' && category !== 'shade')
    .map(product => product.collectionName))].filter(Boolean)
  expect(new Set(names.map(name => name.toLowerCase())).size).toBe(names.length)
  expect(names.filter(name => /\b(sun|sofa|dining|lounge|daybed|reclining|modular|taupe)\b/i.test(name))).toEqual([])
  expect(names.filter(name => name.length > 3 && name === name.toUpperCase())).toEqual([])
})

it.each([
  ['lisbon-dining', 'dining', 'lisbon'], ['zanzibar-dinning', 'dining', 'zanzibar'], ['crete-sun', 'sunlounger', 'crete'],
  ['bella-reclining', 'lounge', 'bella'], ['florida-dining', 'dining', 'florida'], ['berlin-modular', 'lounge', 'berlin'], ['taupe', 'lounge', 'bali'],
])('keeps the old address of %s working', (old, category, family) => {
  expect(familySlug(old)).toBe(family)
  expect(refineProductResults(publicSearchProducts, { category, collection: familySlug(old) }).length).toBeGreaterThan(0)
})
