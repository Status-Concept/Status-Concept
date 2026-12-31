// @vitest-environment node
import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { firstPhotograph, openingOf } from '../scripts/opening-pages.mjs'
import { listPages } from '../scripts/route-pages.mjs'
import { publicSearchProducts } from './data/productCatalog'
import { inPortuguese, pageMarkup } from './openingView'
import { CATEGORY_SLUGS } from './utils/categoryPaths'
import { withLang } from './utils/language'

const asked = markup => firstPhotograph(markup).match(/imagesrcset="([^"]*)" imagesizes="([^"]*)"/)?.slice(1)
const shown = (markup, frame) => markup.match(new RegExp('class="' + frame + '".*?<img [^>]*srcSet="([^"]*)" sizes="([^"]*)"', 's'))?.slice(1)

it('asks early for the photograph that a product opens on, the same file on a phone and on a computer', async () => {
  const wrong = []
  for (const { id } of publicSearchProducts) {
    const markup = await pageMarkup(withLang('/product/' + id, 'pt'))
    const photograph = String(asked(markup))
    if (photograph === 'undefined' || photograph !== String(shown(markup, 'rd-mobile-gallery-track')) || photograph !== String(shown(markup, 'rd-desktop-main-image'))) wrong.push(id)
  }
  expect(wrong).toEqual([])
}, 120000)

it('asks early for the first picture of every category that opens on one', async () => {
  for (const slug of Object.values(CATEGORY_SLUGS)) {
    const markup = await pageMarkup(`/en/products/${slug}/`)
    const [photograph] = markup.split('<main')[1].match(/<img [^>]*fetchPriority="high"[^>]*>/) || []
    expect(photograph, slug).toBeTruthy()
    expect(asked(markup)?.[0], slug).toBe(photograph.match(/srcSet="([^"]*)"/)[1])
  }
})

it('asks early for the photograph at the top of the other pages', async () => {
  for (const page of ['glatz-parasols', 'contact', 'fabric-library']) {
    const [photograph] = (await pageMarkup(`/en/${page}/`)).split('<main')[1].match(/<img [^>]*fetchPriority="high"[^>]*>/) || []
    expect(photograph, page).toBeTruthy()
    expect(asked(await pageMarkup(`/en/${page}/`))?.[0], page).toBe(photograph.match(/srcSet="([^"]*)"/)[1])
  }
})

it('draws every page that has a file of its own', async () => {
  for (const page of listPages([])) for (const lang of ['en', 'pt']) {
    expect(await pageMarkup(withLang('/' + page, lang)), page).toMatch(/<h1[\s>]/)
  }
})

it('names only copies that exist, in every picture of every page', async () => {
  const named = new Set()
  for (const page of listPages(publicSearchProducts.map(({ id }) => id))) {
    for (const [, set] of (await pageMarkup(withLang('/' + page, 'en'))).matchAll(/ srcSet="([^"]*)"/g)) set.split(', ').forEach(entry => named.add(entry.split(' ')[0]))
  }
  expect([...named].filter(file => file.includes('-w1200') || file.includes('-1200')).length).toBeGreaterThan(100)
  // The copies on white are made in the build, one for each width of `copyWidths`.
  const missing = [...named].filter(file => /^\/(product-images|photography|materials)\//.test(file) && !file.includes('/catalogue-opaque/') && !existsSync('public' + file))
  expect(missing).toEqual([])
}, 120000)

it('draws the first screen of a page for its file, in its language and without what can be used', async () => {
  const contact = openingOf(await pageMarkup('/pt/contact/'), inPortuguese)
  expect(contact).toMatch(/^<div id="opening" inert="">/)
  expect(contact.match(/<h1/g)).toHaveLength(1)
  expect(contact).toContain('Fale connosco')
  expect(contact).not.toMatch(/ id="(?!opening)|<(script|style|link|video|iframe|form)[\s>]|<!--/)
  // What comes after the title and its sentence waits for the site.
  const whole = await pageMarkup('/en/product/berlin-modular-sofa/')
  const product = openingOf(whole)
  expect(product.length).toBeLessThan(whole.length / 2)
  expect(product).toContain(firstPhotograph(whole).match(/href="([^"]*)/)[1])
  expect(product).toMatch(/<h1[^>]*>[^<]*Berlin/)
  // The first photograph and all of its controls keep their places until the page loads.
  const home = openingOf(await pageMarkup('/pt/'), inPortuguese)
  expect(home).toMatch(/hero-antalya-lead-chine.*<\/h1>.*Explorar mobiliário.*Ver Antalya.*home-hero-arrows/s)
  expect(home).not.toContain('Visitar um showroom')
  // Both showroom photographs and their captions appear before the controls are live.
  expect(openingOf(await pageMarkup('/en/about/'))).toMatch(/<\/h1>.*Quinta do Lago.*Almancil/s)
  // A list brings its first row, each piece with its name.
  const list = openingOf(await pageMarkup('/en/products/lounge/'))
  expect(list.match(/<article/g)).toHaveLength(4)
  expect(list.match(/<h[23][\s>]/g)).toHaveLength(4)
})

it('draws nothing for a page without a title', () => {
  expect(openingOf('<main><p>Nothing</p></main>')).toBe('')
  expect(openingOf('')).toBe('')
})
