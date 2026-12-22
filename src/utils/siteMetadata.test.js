import { expect, it } from 'vitest'
import { productDescription, productText } from './siteMetadata'
import { publicSearchProducts } from '../data/productCatalog'
import { ptTaglines } from '../data/productCopyPt'

const describeProduct = (product, pt) => productDescription('Name', pt, productText(product, pt, { grill: 'Texto em português.' }))

it('takes the description from the text a product has in that language', () => {
  const written = { id: 'a', copy: ['English copy.', 'Texto próprio.'], tagline: 'Tagline.' }
  expect(describeProduct(written, false)).toBe('Name · English copy.')
  expect(describeProduct(written, true)).toBe('Name · Texto próprio.')
  expect(describeProduct({ id: 'b', tagline: 'Tagline.' }, false)).toBe('Name · Tagline.')
  expect(describeProduct({ id: 'grill', tagline: 'Tagline.' }, true)).toBe('Name · Texto em português.')
})

it('keeps the general sentence when that language has no text', () => {
  expect(describeProduct({ id: 'b', tagline: 'English only.' }, true)).toContain('Consulte os detalhes')
  expect(describeProduct({ id: 'c' }, false)).toContain('Explore the details')
})

it('never exceeds the limit or cuts a word', () => {
  const text = 'word '.repeat(80).trim()
  const result = productDescription('Name', false, text)
  expect(result.length).toBeLessThanOrEqual(155)
  expect(result).toMatch(/ word…$/)
  for (const product of publicSearchProducts) for (const pt of [false, true]) {
    expect(productDescription(product.name, pt, productText(product, pt, ptTaglines)).length, product.id).toBeLessThanOrEqual(155)
  }
})
