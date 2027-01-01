import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { publicSearchProducts } from '../data/productCatalog'
import { PRODUCT_CATEGORIES } from '../data/productTaxonomy'
import { withLang } from '../utils/language'
import ProductDetail from './status-concept-product-detail'
import Products from './status-concept-products'

// What every product page and every list shows, as one short code each. A failure names the pages that
// changed and, for each, two files to compare: the page as it was the last time this test passed on this
// computer, and as it is now. If the change is meant, record the new codes with `npx vitest run page-output -u`.
const page = address => renderToStaticMarkup(<MemoryRouter initialEntries={[address]}>
  <AuthProvider><FavoritesProvider><ToastProvider><Routes>
    <Route path="/:lang/product/:id/*" element={<ProductDetail />} />
    <Route path="/:lang/products/*" element={<Products />} />
  </Routes></ToastProvider></FavoritesProvider></AuthProvider>
</MemoryRouter>)
  // React numbers its ids by position, and a file can move without the page changing.
  .replace(/_R_\w*_/g, '')
  .replace(/\/src\/[^"' ]*\//g, '')
  // The footer says the current year: the codes were recorded in 2026, and a new year changes no page.
  .replace(/© \d{4} STATVS/g, '© 2026 STATVS')

const code = html => createHash('sha256').update(html).digest('hex').slice(0, 12)
const pagesOf = addresses => new Map(addresses.map(address => [address, page(address)]))
const codes = pages => Object.fromEntries([...pages].map(([address, html]) => [address, code(html)]))

const folder = '.cache/page-output'
const fileOf = (address, now = '') => `${folder}/${address.replace(/[^\w-]+/g, '_')}${now}.html`
// One tag to a line, so that two files can be compared.
const readable = html => html.replaceAll('><', '>\n<')

function expectSamePages(pages) {
  // Cover text, live regions, image descriptions and control names in both languages.
  for (const [address, html] of pages) expect(html, address).not.toMatch(/\b(?:AI|IA)\b/i)
  mkdirSync(folder, { recursive: true })
  try {
    expect(codes(pages)).toMatchSnapshot()
  } catch (error) {
    const changed = [...pages].filter(([address, html]) => !existsSync(fileOf(address)) || readFileSync(fileOf(address), 'utf8') !== readable(html))
    for (const [address, html] of changed) writeFileSync(fileOf(address, '.now'), readable(html))
    const files = changed.slice(0, 10).map(([address]) => existsSync(fileOf(address))
      ? `${address}: compare ${fileOf(address)} with ${fileOf(address, '.now')}`
      : `${address}: ${fileOf(address, '.now')} (no earlier copy here: run this test on the version before the change)`)
    throw new Error(`${changed.length} pages changed.\n${files.join('\n')}\n${error.message}`, { cause: error })
  }
  for (const [address, html] of pages) writeFileSync(fileOf(address), readable(html))
}

for (const lang of ['en', 'pt']) {
  it(`keeps the ${lang} product pages as they are`, () => {
    // Under the address it is served at: an older one only leads there and shows nothing of its own.
    const pages = pagesOf(publicSearchProducts.map(({ id }) => withLang(`/product/${id}`, lang)).sort())
    expect(new Set(Object.values(codes(pages))).size).toBe(pages.size)
    expectSamePages(pages)
  }, 120000)

  it(`keeps the ${lang} lists as they are`, () => {
    const lists = pagesOf([
      '/products',
      ...PRODUCT_CATEGORIES.map(({ key }) => `/products?cat=${key}`),
      ...['sicily', 'berlin', 'bali', 'luanda', 'antigua', 'oxford', 'bermuda'].map(name => `/products?cat=lounge&collection=${name}`),
      '/products?cat=dining&collection=laguna', '/products?cat=lounge&collection=antigua&piece=antigua-canvas', '/products?cat=dining&type=table', '/products?cat=lounge&subcat=rope',
      '/products?cat=kitchen&collection=teak', '/products?cat=lounge&view=list&sort=name', '/products?q=berlin', '/products?q=teak',
    ].map(address => withLang(address, lang)))
    // An address that only leads back to another list would record nothing of its own.
    expect(new Set(lists.values()).size).toBe(lists.size)
    expectSamePages(lists)
  }, 120000)
}
