import { expect, it } from 'vitest'
import { ACCOUNT_TITLES, CATEGORY_TITLES, COLLECTIONS, PAGE_DESCRIPTIONS, PAGE_TITLES, collectionDescription, listMetadata, productDescription } from './siteMetadata'
import { productText } from './productPage'
import { pageTitle, productSchema, productSummary, productTitle } from './productPage'
import { CATEGORY_SLUGS } from './categoryPaths'
import { publicSearchProducts } from '../data/productCatalog'
import { kitchenRanges } from '../data/kitchenRanges'
import { collectionGroups } from './productList'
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
  expect(describeProduct(written, false)).toBe('English copy.')
  expect(describeProduct(written, true)).toBe('Texto próprio.')
  expect(describeProduct({ id: 'b', tagline: 'Tagline.' }, false)).toBe('Tagline.')
  expect(describeProduct({ id: 'grill', tagline: 'Tagline.' }, true)).toBe('Texto em português.')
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

// The pages of an account stay out of search engines, so nobody reads a description of them.
it('gives every page its own description, short enough for a search result', () => {
  const pages = Object.keys(PAGE_TITLES).filter(page => !['/', '/privacidade'].includes(page) && !Object.hasOwn(ACCOUNT_TITLES, page))
  for (const language of [0, 1]) {
    expect(new Set(pages.map(page => PAGE_DESCRIPTIONS[page]?.[language])).size).toBe(pages.length)
    for (const page of pages) expect(PAGE_DESCRIPTIONS[page][language].length, page).toBeLessThanOrEqual(155)
  }
  for (const pt of [false, true]) for (const category of Object.keys(CATEGORY_TITLES)) {
    expect(collectionDescription('Teak Carbon Line', category, pt)).toContain('Teak Carbon Line')
    expect(collectionDescription('Teak Carbon Line', category, pt).length).toBeLessThanOrEqual(155)
  }
})

it('keeps every product title within 60 characters, with none repeated', () => {
  for (const pt of [false, true]) {
    const titles = publicSearchProducts.map(product => pageTitle(product, pt) + ' | STATVS')
    for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(60)
    for (const product of publicSearchProducts) expect(productSummary(product, pt, ptTaglines).length, product.id).toBeLessThanOrEqual(155)
    expect(titles.filter((title, index) => titles.indexOf(title) !== index)).toEqual([])
  }
})

it('says in the title of a parasol what it is, and only there', () => {
  const alexo = publicSearchProducts.find(product => product.id === 'glatz-alexo')
  expect([false, true].map(pt => pageTitle(alexo, pt))).toEqual(['Glatz ALEXO® Parasol', 'Guarda-sol Glatz ALEXO®'])
  expect(productTitle(alexo, true)).toBe('ALEXO®')
  const bali = publicSearchProducts.find(product => product.id === 'bali')
  expect(pageTitle(bali, false)).toBe(productTitle(bali, false) + ' · Outdoor furniture')
  expect(pageTitle(bali, true)).toMatch(/ · (Mobiliário de exterior|Exterior)$/)
})

it('says outdoors in the title of every piece of furniture, and leaves the ones the shop keeps', () => {
  const kept = product => product.category === 'kitchen' || product.id === 'berlin-sun-lounger' || /tahiti/i.test(product.name)
  for (const product of publicSearchProducts.filter(({ id }) => !id.startsWith('glatz-'))) for (const pt of [false, true]) {
    if (kept(product)) expect(pageTitle(product, pt)).toBe(productTitle(product, pt))
    // A long name fills the title by itself.
    else if (productTitle(product, pt).length <= 40) expect(pageTitle(product, pt), product.id).toMatch(pt ? /exterior/i : /outdoor/i)
  }
})

it('tells search engines only what the catalogue says about a product', () => {
  const schema = id => productSchema(publicSearchProducts.find(product => product.id === id), false, { url: 'https://x/', image: undefined, ptTaglines })
  const kitchen = schema('teak-carbon-line-kamado-table')
  expect(kitchen).toMatchObject({ brand: { '@type': 'Brand', name: 'Draco Grills' } })
  expect(kitchen.description).toContain('Kamado Egg barbecue is sold separately')
  expect(schema('glatz-sombrano-s-plus')).toMatchObject({ brand: { name: 'Glatz' }, sku: undefined })
  expect(schema('bali')).toMatchObject({ brand: { name: 'DIVANO' } })
  // Two brands in one set, or a piece whose brand is not known: neither is the brand of the product.
  for (const id of ['berlin', 'bern-dining-armchair', 'corsica']) expect(schema(id).brand, id).toBeUndefined()
  for (const { id } of publicSearchProducts) expect(schema(id)).not.toHaveProperty('offers')
})

it('ends every product description at the end of a sentence, without its name, and repeats none', () => {
  for (const pt of [false, true]) {
    const descriptions = publicSearchProducts.map(product => [productTitle(product, pt), productSummary(product, pt, ptTaglines)])
    for (const [title, text] of descriptions) {
      expect(text, title).toMatch(/[.!?]$/)
      expect(text.startsWith(title + ' ·'), title).toBe(false)
      expect(text, title).not.toMatch(/Int\. (?:Patents|Design)/)
    }
    expect(new Set(descriptions.map(([, text]) => text)).size).toBe(descriptions.length)
  }
})

it('knows by name every collection that has a page of its own', () => {
  for (const category of Object.keys(CATEGORY_SLUGS)) {

    // A family with one piece opens that piece.
    const listed = category === 'kitchen' ? kitchenRanges.map(({ key }) => key) : collectionGroups(publicSearchProducts, category)
      .filter(({ pieces }) => pieces.length > 1).map(({ key }) => key)
    expect(Object.keys(COLLECTIONS[category]).sort(), category).toEqual(listed.sort())
  }
})

it('gives a list the title of what it shows', () => {
  const title = (category, query, pt = false) => listMetadata(category, new URLSearchParams(query), pt).title
  expect(title('shade', 'browse=collections')).toBe('Parasols & shade solutions')
  expect(title('tables', 'browse=collections')).toBe('Outdoor coffee & side tables')
  expect(title('kitchen', 'mode=built-in')).toBe('Built-in kitchens')
  expect(title('kitchen', 'mode=built-in', true)).toBe('Cozinhas de encastrar')
  expect(title('lounge', 'collection=foo-bar')).toBe('Outdoor sofas & lounge furniture')
  expect(title('kitchen', 'collection=zzz')).toBe('Outdoor kitchens')
  expect(title('kitchen', 'collection=teak', true)).toBe('Teca · Cozinhas de exterior')
  expect(title('shade', 'collection=giant-parasols', true)).toBe('Chapéus gigantes · Soluções de sombra')
  expect(title('lounge', 'q=sofa')).toBe('Search: sofa')
})
