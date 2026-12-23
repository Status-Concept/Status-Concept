import { expect, it } from 'vitest'
import { publicSearchProducts } from './productCatalog'
import { kitchenProductDetails } from './kitchenProducts'
import { glatzProductDetails } from './glatzProducts'
import { ptKitchenNames } from './kitchenNamesPt'
import { ptTaglines, ptSpecValue, ptSpecValues } from './productCopyPt'
import { kitchenDetails } from './kitchenDetails'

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
  // The Snooze and the Santorini are described by hand in both languages; any other extra entry is a leftover.
  expect(Object.keys(ptTaglines).sort()).toEqual([...published.map(product => product.id), 'santorini-lounge', 'snooze-emu'].sort())
})

it('writes kitchen measurements with the Portuguese letters and the same numbers', () => {
  expect(ptSpecValue('119cm (H) x 110cm (W) x 73.5cm (D)')).toBe('119 cm (A) × 110 cm (L) × 73,5 cm (P)')
  expect(ptSpecValue('81cm (L) x 53.3cm (H) x 63cm (D)')).toBe('81 cm (L) × 53,3 cm (A) × 63 cm (P)')
  for (const [id, product] of Object.entries(kitchenDetails)) {
    for (const value of [...product.specs.map(spec => spec.value), ...product.dims.map(row => row.note)].filter(Boolean)) {
      expect(ptSpecValue(value), id).not.toMatch(/\((W|H|D)\b|\b(per|when|burner)\b/)
      if (/\([WLHD]\b/.test(value)) expect(ptSpecValue(value).replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g), id).toEqual(value.match(/\d+(\.\d+)?/g))
    }
  }
})

it('keeps every number of the English description in the Portuguese one', () => {
  for (const { id } of published) {
    for (const number of details[id].tagline.match(/\d+(?:[.,]\d+)?/g) || []) expect(ptTaglines[id], id + ' · ' + number).toContain(number)
  }
})

it('names every published kitchen product in Portuguese', () => {
  const kitchens = published.filter(product => product.category === 'kitchen')
  expect(Object.keys(ptKitchenNames).sort()).toEqual(kitchens.map(product => product.id).sort())
  const english = {}
  for (const { id, name, ptName } of kitchens) {
    expect(ptName, id).toBe(ptKitchenNames[id])
    expect(ptName, id).not.toBe(name)
    expect(ptName.match(/\d+/g), id).toEqual(name.match(/\d+/g))
    expect(english[ptName] || name, id).toBe(name)
    english[ptName] = name
  }
})
