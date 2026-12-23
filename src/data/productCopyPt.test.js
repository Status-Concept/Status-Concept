import { expect, it } from 'vitest'
import { publicSearchProducts } from './productCatalog'
import { glatzDetails } from './glatzDetails'
import { ptKitchenNames } from './kitchenNamesPt'
import { ptTaglines, ptSpecValue, ptSpecValues } from './productCopyPt'
import { kitchenDetails } from './kitchenDetails'
import { specText } from '../utils/specText'

const details = { ...kitchenDetails, ...glatzDetails }
const published = publicSearchProducts.filter(product => ['kitchen', 'shade'].includes(product.category))
const fixed = new Set(['Sku', 'Type', 'Dimensions', 'Heat Output', 'Cooking Area'])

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

it('writes every line of a kitchen sheet with the numbers the supplier gives, in both languages', () => {
  expect(ptSpecValue('119cm (H) x 110cm (W) x 73.5cm (D)')).toBe('110 × 73,5 × 119 cm (L × P × A)')
  expect(specText('119cm (H) x 110cm (W) x 73.5cm (D)')).toBe('110 × 73.5 × 119 cm (W × D × H)')
  const numbers = text => new Set(text.replace(/\b([1-9]\d{0,2})[,\u00a0](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g))
  for (const [id, product] of Object.entries(kitchenDetails)) {
    for (const value of [...product.specs.map(spec => spec.value), ...product.dims.map(row => row.note)].filter(Boolean)) {
      const pt = ptSpecValue(value), en = specText(value)
      expect(pt, id).not.toMatch(/\((W|H|D)\b|\b(per|when|burner)\b/)
      expect(en + pt, id).not.toMatch(/ > |KW|SqM|cm2|\dcm/)
      expect(numbers(pt), id).toEqual(numbers(en))
      for (const number of numbers(en)) expect([...numbers(value)], id + ' · ' + value).toContain(number)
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
