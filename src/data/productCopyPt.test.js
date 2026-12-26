import { expect, it } from 'vitest'
import { publicSearchProducts } from './productCatalog'
import { glatzDetails } from './glatzDetails'
import { ptKitchenNames } from './kitchenNamesPt'
import { ptTaglines, ptSpecValue, ptSpecValues } from './productCopyPt'
import { kitchenDetails } from './kitchenDetails'
import { specText } from '../utils/specText'
import { kitchenTitles } from './kitchenTitles'

const details = { ...kitchenDetails, ...glatzDetails }
const published = publicSearchProducts.filter(product => ['kitchen', 'shade'].includes(product.category))
const fixed = new Set(['SKU', 'Type', 'Dimensions', 'Heat output', 'Cooking area'])

it('has Portuguese copy for every published kitchen and parasol product', () => {
  expect(published.length).toBeGreaterThan(0)
  for (const { id } of published) {
    expect(ptTaglines[id], id).toBeTruthy()
    expect(ptTaglines[id], id).not.toBe(details[id].tagline)
    for (const spec of details[id].specs.filter(item => !fixed.has(item.label))) expect(ptSpecValues[spec.value], id + ' · ' + spec.value).toBeTruthy()
  }
  // The Snooze and the Santorini are described by hand in both languages, and the parasols wait for their page
  // with the text ready; any other extra entry is a leftover.
  const described = [...published.map(product => product.id), ...Object.keys(glatzDetails), 'santorini-lounge', 'snooze-emu']
  expect(Object.keys(ptTaglines).sort()).toEqual([...new Set(described)].sort())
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
    // Both languages write the count in words, and the same count.
    const count = (text, words) => words.findIndex(word => word.test(text))
    expect(count(ptName, [/\bduas portas/, /\btrês gavetas/, /\bquatro queimadores/, /\bseis queimadores/]), id)
      .toBe(count(name, [/\bTwo-Door/, /\bThree-Drawer/, /\bFour-Burner/, /\bSix-Burner/]))
    expect(english[ptName] || name, id).toBe(name)
    english[ptName] = name
  }
})

it('writes the short titles of the kitchens in the words of the page', () => {
  for (const [id, titles] of Object.entries(kitchenTitles)) {
    for (const title of [titles].flat()) {
      expect(title, id).not.toMatch(/\bBBQ\b|\binox\b|\b\d [BD]/i)
      expect(title.length, id).toBeLessThanOrEqual(51)
    }
  }
})
