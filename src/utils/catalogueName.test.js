import { expect, it } from 'vitest'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { glatzProductDetails } from '../data/glatzProducts'
import { withDisplayOverride } from '../data/displayOverrides'
import { ptTaglines } from '../data/productCopyPt'
import gallery from '../data/statusConceptPublicImages.json'
import { catalogueName } from './catalogueName'
import { searchProducts } from './productSearch'

it('writes the registered sign and leaves out the names a camera gives', () => {
  expect(catalogueName('CASTELLO(R) Pro')).toBe('CASTELLO® Pro')
  for (const name of ['Dsc 8064e F0d0726e-0eb8-444f-b6c0-50d6d665e29e', 'Dsc 8063e', 'Dsc06261', 'IMG_2041', '_MG_0042',
    '170ab02b-837e-4be1-9988-85a3663af9b2-m', 'Aa687425-3762-4927-9140-b690f9075f0d']) expect(catalogueName(name), name).toBe('')
  for (const name of ['Sicily Modular Set', 'Dra5040', 'Emu - Snooze Deck Chair', 'Dx28815']) expect(catalogueName(name)).toBe(name)
  expect(catalogueName(undefined)).toBeUndefined()
})

it('publishes no product with an import mark or without a name', () => {
  const products = [...routableProducts, ...publicSearchProducts, ...Object.values(glatzProductDetails).map(withDisplayOverride)
    .filter(product => routableProducts.some(({ id }) => id === product.id))]
  for (const { id, name, ptName = name } of products) {
    expect(name, id).toBeTruthy()
    expect(name + ptName, id).not.toMatch(/\(R\)|\(Emu\)|Espreguicadeira/)
  }
})

it('writes the registered sign in the descriptions too', () => {
  for (const id of ['glatz-castello-pro', 'glatz-palazzo-noblesse', 'glatz-sombrano-s-plus']) {
    const { desc, tagline } = withDisplayOverride(glatzProductDetails[id])
    const texts = [desc, tagline, ptTaglines[id], routableProducts.find(product => product.id === id).tagline].join(' ')
    expect(texts, id).not.toContain('(R)')
    expect(texts, id).toContain('®')
  }
})

it('names and describes the Snooze by what the photographs show', () => {
  const snooze = routableProducts.find(({ id }) => id === 'snooze-emu')
  expect(snooze).toMatchObject({ name: 'Snooze Deck Chair', ptName: 'Cadeira de repouso Snooze', category: 'lounge', productType: ['armchair'] })
  expect(snooze.desc).toBe(snooze.tagline)
  expect(snooze.desc).not.toMatch(/Emu|based on/)
  expect(routableProducts.find(({ id }) => id === 'panama-sun-lounger').ptName).toBe('Espreguiçadeira Panama')
})

it('still finds the parasols by the name people write', () => {
  for (const [query, id] of [['castello', 'glatz-castello-pro'], ['palazzo noblesse', 'glatz-palazzo-noblesse'], ['sombrano', 'glatz-sombrano-s-plus']])
    expect(searchProducts(publicSearchProducts, query).map(product => product.id), query).toContain(id)
})

it('gives the photo library no title that starts with a camera name', () => {
  expect(gallery.map(image => catalogueName(image.productName)).filter(name => /^dsc/i.test(name))).toEqual([])
})

it('counts the doors, drawers and burners of every kitchen in the same way', () => {
  const kitchens = publicSearchProducts.filter(product => product.category === 'kitchen')
  for (const { id, name } of kitchens) expect(name, id).not.toMatch(/\b\d (Burner|Drawer|Door)|Triple Drawer|Double Door|Stainless (Single|Double)/)
  expect(new Set(kitchens.map(({ name }) => name)).size).toBe(kitchens.length)
})
