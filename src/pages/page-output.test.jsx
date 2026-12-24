import { createHash } from 'node:crypto'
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

// What every product page and every list shows, as one short code each. A failure names the
// pages that changed. If the change is meant, record the new codes with `npx vitest run page-output -u`.
const page = address => renderToStaticMarkup(<MemoryRouter initialEntries={[address]}>
  <AuthProvider><FavoritesProvider><ToastProvider><Routes>
    <Route path="/:lang/product/:id/*" element={<ProductDetail />} />
    <Route path="/:lang/products/*" element={<Products />} />
  </Routes></ToastProvider></FavoritesProvider></AuthProvider>
</MemoryRouter>)
  // React numbers its ids by position, and a file can move without the page changing.
  .replace(/_R_\w*_/g, '')
  .replace(/\/src\/[^"' ]*\//g, '')

const code = address => createHash('sha256').update(page(address)).digest('hex').slice(0, 12)
const codes = addresses => Object.fromEntries(addresses.map(address => [address, code(address)]))

for (const lang of ['en', 'pt']) {
  it(`keeps the ${lang} product pages as they are`, () => {
    // Under the address it is served at: an older one only leads there and shows nothing of its own.
    const pages = codes(publicSearchProducts.map(({ id }) => withLang(`/product/${id}`, lang)).sort())
    expect(new Set(Object.values(pages)).size).toBe(Object.keys(pages).length)
    expect(pages).toMatchSnapshot()
  }, 120000)

  it(`keeps the ${lang} lists as they are`, () => {
    const lists = codes([
      '/products',
      ...PRODUCT_CATEGORIES.map(({ key }) => `/products?cat=${key}`),
      '/products?cat=lounge&browse=collections',
      ...['sicily', 'berlin', 'bali', 'luanda', 'antigua', 'oxford', 'bermuda'].map(name => `/products?cat=lounge&collection=${name}`),
      '/products?cat=dining&collection=florida', '/products?cat=dining&type=table', '/products?cat=lounge&subcat=rope',
      '/products?cat=kitchen&collection=teak', '/products?cat=lounge&view=list&sort=name', '/products?q=berlin', '/products?q=teak',
    ].map(address => withLang(address, lang)))
    // An address that only leads back to another list would record nothing of its own.
    expect(new Set(Object.values(lists)).size).toBe(Object.keys(lists).length)
    expect(lists).toMatchSnapshot()
  }, 120000)
}
