import { expect, it } from 'vitest'
import { glatzDetails, glatzList } from './glatzDetails'
import { routableProducts } from './productCatalog.source'
import { kitchenDetails } from './kitchenDetails'
import { cataloguePhotos } from './cataloguePhotos'
import { publicSearchProducts } from './productCatalog'
import { pageProduct } from './productPages'
import { ptSpecValue, ptTaglines } from './productCopyPt'
import { productText } from '../utils/productPage'
import { shortTexts } from './productTexts'

const furniture = publicSearchProducts.filter(product => !['kitchen', 'shade'].includes(product.category))
const textsOf = product => [false, true].map(pt => productText({ ...product, ...pageProduct(product.id) }, pt, ptTaglines))

it('gives every published product a text of its own, in both languages', () => {
  const seen = new Map()
  for (const product of publicSearchProducts) for (const text of textsOf(product)) {
    expect(text, product.id).toMatch(/\.$/)
    expect(seen.get(text) || product.id, text).toBe(product.id)
    seen.set(text, product.id)
  }
})

it('writes the short texts only for pieces with no other text, in two sentences or fewer', () => {
  for (const [id, texts] of Object.entries(shortTexts)) {
    expect(furniture.some(product => product.id === id), id).toBe(true)
    expect(pageProduct(id).copy, id).toBeUndefined()
    for (const text of texts) {
      expect(text.split(/\. /).length, id).toBeLessThanOrEqual(2)
      expect(text, id).not.toMatch(/\d/)
    }
  }
})

it('names no material that the catalogue does not give', () => {
  const words = { aluminium: /alumin/i, teak: /\bteak\b|\bteca\b/i, ceramic: /ceramic|cerâmic/i, rope: /\brope\b|\bcorda\b/i, steel: /\bsteel\b|\baço\b/i }
  for (const [id, texts] of Object.entries(shortTexts)) {
    const product = pageProduct(id)
    const known = JSON.stringify([product.name, product.materialFamilies, product.specs, product.materials]).toLowerCase()
    for (const [material, word] of Object.entries(words)) if (texts.some(text => word.test(text))) expect(known, id + ' · ' + material).toContain(material)
  }
})

it('talks about the piece, and says so when a colour is only the one in the photograph', () => {
  for (const product of furniture) for (const text of textsOf(product)) expect(text, product.id)
    .not.toMatch(/gallery|close-up|overhead view|Select a fabric|Compare the|\bshown\b|galeria|pormenor|vista de cima|fotografado em|mostrada em|Compare as/i)
  for (const id of ['cairo-sofa-set', 'dakkar', 'local-product-79d24eb70f26', 'local-product-curated-celia-living-armchair-artie-ivory-white-dune', 'local-product-curated-celia-dining-armchair-artie-ivory-white-dune']) {
    const [en, pt] = cataloguePhotos.get(id).copy
    expect(en, id).toMatch(/photograph/)
    expect(pt, id).toMatch(/fotografia/)
  }
})

it('lets Glatz, and not STATVS, speak as the maker, with one way of writing signs and measures', () => {
  const texts = [...glatzList.map(({ desc }) => desc), ...Object.values(glatzDetails).flatMap(({ tagline, specs, materials }) => [tagline, ...specs.map(({ value }) => value), ...materials]), ...Object.values(ptTaglines)]
  const described = Object.entries(glatzDetails).flatMap(([id, { tagline }]) => [tagline, ptTaglines[id]])
  for (const text of described) expect(text).not.toMatch(/(?<!\p{L})(we|our|us|noss[oa]s?|utilizamos)(?!\p{L})/iu)
  // The description search engines receive comes from the list, not from the page.
  for (const { id, desc, tagline } of routableProducts.filter(({ id }) => glatzDetails[id])) expect({ desc, tagline }, id).toEqual({ desc: glatzDetails[id].desc, tagline: glatzDetails[id].tagline })
  for (const { desc } of glatzList) expect(desc).not.toMatch(/\b(we|our)\b/i)
  for (const text of texts) expect(text).not.toMatch(/allrounder|\u2205|\d-\d| - |\d(km|mm)\b|360 degrees (solar|rotation)/)
})

it('has every parasol in Portuguese, with the numbers of the English text', () => {
  const numbers = text => [...new Set((text.match(/\d+(?:[.,]\d+)?/g) || []).map(number => number.replace(',', '.')))].sort()
  expect(Object.keys(glatzDetails)).toHaveLength(21)
  for (const [id, { tagline, specs, materials }] of Object.entries(glatzDetails)) {
    expect(ptTaglines[id], id).toMatch(/chapéu de sol/)
    expect(numbers(ptTaglines[id]), id).toEqual(numbers(tagline))
    for (const value of [...specs.map(spec => spec.value), ...materials]) {
      const pt = ptSpecValue(value)
      expect(pt === value && /[a-z]{4}/.test(value) ? value : '', id).toBe('')
      expect(numbers(pt), value).toEqual(numbers(value))
    }
  }
})

it('shows only facts in the specifications of a piece', () => {
  for (const product of [...furniture, ...Object.values(kitchenDetails)]) {
    for (const { label, value } of pageProduct(product.id)?.specs || []) {
      expect(['Category', 'Collection', 'Availability'], product.id).not.toContain(label)
      expect(value, product.id + ' · ' + label).toBeTruthy()
    }
  }
})
