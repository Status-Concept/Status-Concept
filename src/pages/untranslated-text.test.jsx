import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { publicSearchProducts } from '../data/productCatalog'
import { translations } from '../data/translations'
import { CATEGORY_SLUGS } from '../utils/categoryPaths'
import { productSlug } from '../utils/productSlugs'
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

// The words of the page itself: the menu and the footer have texts even when a page draws nothing.
// The words of the page itself. One that is still loading, or that failed, has no title and next to no words.
const bodyOf = html => {
  const main = new DOMParser().parseFromString(html, 'text/html').querySelector('main')
  return (main?.querySelector('h1') && main.innerHTML.replace(/<[^>]*>/g, ' ').match(/\p{L}{2,}/gu)) || []
}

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
  'Popular', 'SWISSMADE', 'STATVS · 404',
  'Antigua', 'Bali', 'Berlin', 'Emu', 'Glatz', 'Luanda', 'Oxford', 'Sicily', 'Teak Carbon Line'])
const word = /[a-z]{3}/i

const pages = ['', ...Object.values(CATEGORY_SLUGS).map(slug => '/products/' + slug), '/products', '/products/lounge?collection=antigua', '/products/lounge?collection=antigua&piece=antigua-coffee-table',
  '/fabric-library', '/glatz-parasols', '/projects', '/after-care', '/images', '/about', '/contact', '/contact?enquiry=1', '/favorites',
  '/privacy', '/cookies', '/terms', '/no-such-page']

it('leaves no English text on the Portuguese pages', () => {
  const found = {}
  for (const address of [...pages, ...publicSearchProducts.map(({ id }) => '/product/' + productSlug(id))]) {
    const pages = [markup('en', address), markup('pt', address)]
    const [english, portuguese] = pages.map(textsOf)
    // An address that stops opening its page would leave nothing to compare.
    expect(english.has('STATVS · 404') || portuguese.has('STATVS · 404'), address).toBe(address === '/no-such-page')
    expect(Math.min(...pages.map(page => bodyOf(page).length)), address).toBeGreaterThan(10)
    for (const text of portuguese) {
      // A text that is equal in both languages was either forgotten or is a name.
      if (word.test(text) && english.has(text) && !translations[text] && !SAME.has(text)) found[text] ||= address
    }
  }
  expect(found).toEqual({})
}, 120000)
