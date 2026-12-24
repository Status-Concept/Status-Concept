import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { publicSearchProducts } from '../data/productCatalog'
import { PRODUCT_CATEGORIES } from '../data/productTaxonomy'
import { translations } from '../data/translations'
import FabricLibrary from './fabric-library'
import NotFound from './NotFound'
import About from './status-concept-about'
import AfterCare from './status-concept-aftercare'
import Contact from './status-concept-contact'
import Terrace from './status-concept-favorites'
import Glatz from './status-concept-glatz'
import Homepage from './status-concept-homepage'
import Images from './status-concept-images'
import Legal from './status-concept-legal'
import ProductDetail from './status-concept-product-detail'
import Products from './status-concept-products'
import Projects from './status-concept-projects'

// Unlike the static markup, this keeps the pieces of a sentence apart, as they are in the page.
const markup = (lang, address) => renderToString(<MemoryRouter initialEntries={[`/${lang}${address}`]}>
  <AuthProvider><FavoritesProvider><ToastProvider><Routes><Route path="/:lang">
    <Route index element={<Homepage />} />
    <Route path="product/:id/*" element={<ProductDetail />} />
    <Route path="products/*" element={<Products />} />
    <Route path="fabric-library" element={<FabricLibrary />} />
    <Route path="glatz-parasols" element={<Glatz />} />
    <Route path="projects" element={<Projects />} />
    <Route path="after-care" element={<AfterCare />} />
    <Route path="images" element={<Images />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="favorites" element={<Terrace />} />
    <Route path="privacy" element={<Legal doc="privacy" />} />
    <Route path="cookies" element={<Legal doc="cookies" />} />
    <Route path="terms" element={<Legal doc="terms" />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></ToastProvider></FavoritesProvider></AuthProvider>
</MemoryRouter>)

const textsOf = html => {
  const root = new DOMParser().parseFromString(html, 'text/html').body
  // The same nodes that TranslationLayer leaves alone, and names marked as English.
  for (const node of root.querySelectorAll('script, style, noscript, svg, textarea, [data-no-translate]')) node.remove()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const texts = new Set()
  while (walker.nextNode()) texts.add(walker.currentNode.nodeValue.trim().replace(/\s+/g, ' '))
  return texts
}

// Names, places and words that are the same in both languages.
const SAME = new Set(['Almancil', 'Quinta do Lago', 'Showroom Almancil', 'Showroom Quinta do Lago', 'Email', 'WhatsApp',
  'Popular', 'SWISSMADE', 'STATVS · 404', 'Nero Black', 'Carbon Teak', 'Natural Teak'])
const word = /[a-z]{3}/i

const pages = ['', ...PRODUCT_CATEGORIES.map(({ key }) => `/products?cat=${key}`), '/products', '/products?cat=lounge&browse=collections',
  '/fabric-library', '/glatz-parasols', '/projects', '/after-care', '/images', '/about', '/contact', '/contact?enquiry=1', '/favorites',
  '/privacy', '/cookies', '/terms', '/no-such-page']

it('leaves no English text on the Portuguese pages', () => {
  const found = {}
  for (const address of [...pages, ...publicSearchProducts.map(({ id }) => `/product/${id}`)]) {
    const english = textsOf(markup('en', address))
    for (const text of textsOf(markup('pt', address))) {
      // A text that is equal in both languages was either forgotten or is a name.
      if (word.test(text) && english.has(text) && !translations[text] && !SAME.has(text)) found[text] ||= address
    }
  }
  expect(found).toEqual({})
}, 120000)
