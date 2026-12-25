import { expect, it } from 'vitest'
import { kitchenCopy } from './kitchenCopy'
import { kitchenDetails } from './kitchenDetails'
import { publicSearchProducts } from './productCatalog'

it('describes every published kitchen product in two short sentences, in both languages', () => {
  const kitchens = publicSearchProducts.filter(product => product.category === 'kitchen')
  expect(Object.keys(kitchenCopy).sort()).toEqual(kitchens.map(product => product.id).sort())
  for (const { id, desc } of kitchens) {
    const [en, pt] = kitchenCopy[id]
    for (const text of [en, pt]) {
      expect(text.match(/[.](?= |$)/g), id).toHaveLength(2)
      expect(text.length, id).toBeLessThan(190)
    }
    expect(en, id).not.toMatch(/\bBBQ|stunning|exquisite|elegan|sophisticat|luxur|alfresco|elevate/i)
    expect(kitchenDetails[id].tagline, id).toBe(en)
    expect(desc, id).toBe(en)
  }
  const texts = Object.values(kitchenCopy).flat()
  expect(texts.filter((text, index) => texts.indexOf(text) !== index)).toEqual([])
})

it('names the granite top in the material of every cabinet that has it in the name', () => {
  const granite = Object.entries(kitchenDetails).filter(([id]) => id.endsWith('granite-top'))
  expect(granite).not.toEqual([])
  for (const [id, product] of granite) expect(product.materials, id).toEqual(['304-grade black stainless steel, granite top'])
})
