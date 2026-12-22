import { expect, it } from 'vitest'
import { CATEGORY_TITLES, PAGE_DESCRIPTIONS, PAGE_TITLES, productDescription, productText } from './siteMetadata'
import { CATEGORY_SLUGS } from './categoryPaths'
import { publicSearchProducts } from '../data/productCatalog'
import { ptTaglines } from '../data/productCopyPt'

const describeProduct = (product, pt) => productDescription('Name', pt, productText(product, pt, { grill: 'Texto em português.' }))

it('gives every category page its own title and description in both languages', () => {
  expect(Object.keys(CATEGORY_SLUGS)).toEqual(Object.keys(CATEGORY_TITLES))
  const pages = Object.values(CATEGORY_SLUGS).map(slug => '/products/' + slug)
  for (const texts of [PAGE_TITLES, PAGE_DESCRIPTIONS]) for (const language of [0, 1]) {
    expect(new Set(pages.map(page => texts[page][language])).size).toBe(pages.length)
  }
  for (const page of pages) for (const text of PAGE_DESCRIPTIONS[page]) expect(text.length, page).toBeLessThanOrEqual(155)
})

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
