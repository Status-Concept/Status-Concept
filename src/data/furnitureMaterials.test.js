import { expect, it } from 'vitest'
import { furnitureMaterials } from './furnitureMaterials'
import { publicSearchProducts } from './productCatalog'
import { ptSpecValues } from './productCopyPt'
import { pageProduct } from './productPages'
import { getProductFacets } from './productTaxonomy'
import { searchProducts } from '../utils/productSearch'

const published = new Map(publicSearchProducts.map(product => [product.id, product]))
const familyOf = [['aluminium', /aluminium/i], ['upholstered', /fabric|cushion/i], ['ceramic', /ceramic/i]]

it.each(Object.entries(furnitureMaterials))('shows the materials of %s on its page and in the filters, also in Portuguese', (id, materials) => {
  expect(published.has(id)).toBe(true)
  expect(pageProduct(id).materials).toEqual(materials)
  expect(new Set(materials).size).toBe(materials.length)
  for (const material of materials) expect(ptSpecValues[material], material).toBeTruthy()
  const { materialFamilies } = getProductFacets(published.get(id))
  for (const [family, words] of familyOf) if (words.test(materials.join())) expect(materialFamilies).toContain(family)
})

it('names one fabric for each piece, except where the colour decides it', () => {
  for (const [id, materials] of Object.entries(furnitureMaterials)) {
    const fabrics = ['Sunbrella', 'Olefin'].filter(name => materials.join().includes(name))
    expect(fabrics.length, id).toBeLessThan(id === 'bali-lounge-2' ? 3 : 2)
  }
})

it('finds a piece by its fabric, also in Portuguese', () => {
  const idsFor = query => searchProducts(publicSearchProducts, query).map(product => product.id)
  const found = idsFor('sunbrella')
  expect(found).toEqual(expect.arrayContaining(['sicily-modular-set', 'berlin', 'antigua-two-seater', 'bali', 'versailles-lounge']))
  expect(found).not.toContain('tokyo-lounge')
  expect(idsFor('olefina')).toEqual(idsFor('olefin'))
  expect(idsFor('olefina').sort()).toEqual(['bali-lounge-2', 'tokyo-lounge'])
})
