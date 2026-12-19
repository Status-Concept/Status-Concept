import { expect, it } from 'vitest'
import { publicSearchProducts } from './productCatalog'
import { kitchenProductDetails } from './kitchenProducts'
import { glatzProductDetails } from './glatzProducts'
import { ptTaglines, ptSpecValues } from './productCopyPt'

const details = { ...kitchenProductDetails, ...glatzProductDetails }
const published = publicSearchProducts.filter(product => ['kitchen', 'shade'].includes(product.category))
const fixed = new Set(['Sku', 'Dimensions', 'Heat Output', 'Cooking Area'])

it('has Portuguese copy for every published kitchen and parasol product', () => {
  expect(published.length).toBeGreaterThan(0)
  for (const { id } of published) {
    expect(ptTaglines[id], id).toBeTruthy()
    expect(ptTaglines[id], id).not.toBe(details[id].tagline)
    for (const spec of details[id].specs.filter(item => !fixed.has(item.label))) expect(ptSpecValues[spec.value], id + ' · ' + spec.value).toBeTruthy()
  }
  expect(Object.keys(ptTaglines).sort()).toEqual(published.map(product => product.id).sort())
})

it('keeps every number of the English description in the Portuguese one', () => {
  for (const { id } of published) {
    for (const number of details[id].tagline.match(/\d+(?:[.,]\d+)?/g) || []) expect(ptTaglines[id], id + ' · ' + number).toContain(number)
  }
})
