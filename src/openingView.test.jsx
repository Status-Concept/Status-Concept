// @vitest-environment node
import { expect, it } from 'vitest'
import { firstPhotograph } from '../scripts/opening-pages.mjs'
import { listPages } from '../scripts/route-pages.mjs'
import { publicSearchProducts } from './data/productCatalog'
import { pageMarkup } from './openingView'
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

it('draws every page that has a file of its own', async () => {
  for (const page of listPages([])) for (const lang of ['en', 'pt']) {
    expect(await pageMarkup(withLang('/' + page, lang)), page).toMatch(/<h1[\s>]/)
  }
})
