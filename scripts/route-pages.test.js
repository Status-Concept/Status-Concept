// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ROBOT_CHECK_KEY, SITE_FEATURES } from '../src/config/sitePhase'
import { catalogueAliases } from '../src/data/catalogueAliases'
import { showroomPicture } from '../src/data/pagePictures'
import { publicSearchProducts, routableProducts } from '../src/data/productCatalog'
import { movedProduct, pageProduct } from '../src/data/productPages'
import { retiredPaths } from '../src/data/productSheets'
import { CONTACT, OPENING, SHOWROOMS, SOCIAL_PAGES } from '../src/data/showrooms'
import { productIdFromSlug, productSlug } from '../src/utils/productSlugs'
import { CATEGORY_SLUGS } from '../src/utils/categoryPaths'
import { PAGE_TITLES } from '../src/utils/siteMetadata'
import { firstPhotograph } from './opening-pages.mjs'
import { contentPolicy, isHidden, listPages, notFoundPage, pageModules, renderPage, robotsText, sitemapUrls, sitemapXml, withPolicies } from './route-pages.mjs'

const app = readFileSync('src/App.jsx', 'utf8')
const html = readFileSync('index.html', 'utf8')
const publicProducts = new Map(publicSearchProducts.map(product => [product.id, product]))
const productIds = new Set([...catalogueAliases.keys(), ...Object.keys(retiredPaths), ...routableProducts.map(product => product.id)])
const withdrawnProducts = new Map(routableProducts.filter(({ id }) => !publicProducts.has(id)).map(product => [product.id, product]))
const pages = listPages(productIds)
const context = {
  html, publicProducts, withdrawn: withdrawnProducts, movedTo: movedProduct, sheetOf: pageProduct,
  piecesOf: category => publicSearchProducts.filter(product => product.category === category).map(({ id }) => id),
  socialImages: new Map([['bali', '/social/bali.jpg'], ['snooze', '/social/snooze.jpg']]),
}
const graphOf = page => JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
const jsonOf = (page, id) => JSON.parse(page.match(new RegExp(`<script id="${id}" type="application/ld\\+json">(.*?)</script>`))[1])
const plainOf = page => page.match(/<noscript>(.*?)<\/noscript>/s)[1]
const titleOf = page => page.match(/<title>(.*?)<\/title>/)[1]
const switchedOff = SITE_FEATURES.accounts ? [] : ['login', 'register', 'registar', 'reset-password', 'cliente']

// path → page file, read from the routes themselves.
const imports = new Map([...app.matchAll(/const (\w+) = (?:import\.meta\.env\.\w+ !== false && )?lazyPage\(\(\) => import\('\.\/pages\/([\w/-]+)'\)\)/g)].map(([, name, file]) => [name, file]))
const routes = [...app.matchAll(/path=\{`\$\{prefix\}\/([\w-]+)[^`]*`\} element=\{(?:SITE_FEATURES\.\w+ \? )?<(\w+)/g)]
  .map(([, path, element]) => ({ path, file: imports.get(element) }))
  // Development pages, and the holding page shown while a feature is switched off.
  .filter(({ path, file }) => !['colour-preview', 'cliente'].includes(path) && file !== 'FuturePhase')
// The client area wraps its pages in the check of who is signed in, and names them inside its own route.
const client = app.match(/path=\{`\$\{prefix\}\/cliente`\} element=\{<ProtectedRoute><(\w+)([\s\S]*?)<\/Route>/)
routes.push({ path: 'cliente', file: imports.get(client[1]) },
  ...[...client[2].matchAll(/path="(\w+)" element=\{<(\w+)/g)].map(([, path, element]) => ({ path: 'cliente/' + path, file: imports.get(element) })))

describe('static route pages', () => {
  it('has a page for every route in App.jsx, with the code that route loads', () => {
    expect(routes.length).toBeGreaterThan(12)
    for (const { path, file } of routes) {
      if (switchedOff.includes(path.split('/')[0])) continue
      if (path === 'products' || path === 'product') expect(pages.some(page => page.startsWith(path)), path).toBe(true)
      else expect(pages, path).toContain(path)
      expect(pageModules[path], path).toBe(file)
    }
  })

  it('has no page that the app does not route, and gives each one a title', () => {
    const paths = new Set(routes.map(route => route.path))
    for (const page of Object.keys(pageModules)) expect(paths.has(page), page).toBe(true)
    for (const page of pages.filter(page => page && !page.startsWith('product/'))) expect(PAGE_TITLES['/' + page], page).toHaveLength(2)
  })

  it('covers every category and every address a product has ever had', () => {
    for (const slug of Object.values(CATEGORY_SLUGS)) expect(pages).toContain('products/' + slug)
    for (const id of productIds) expect(pages).toContain('product/' + encodeURIComponent(id))
    expect(new Set(pages).size).toBe(pages.length)
  })

  it('points each language at itself and at the other one', () => {
    const page = renderPage('products/lounge', 'pt', context)
    expect(page).toContain('<html lang="pt-PT">')
    expect(page).toContain('<link rel="canonical" href="https://statusconcept.site/pt/products/lounge/" />')
    expect(page).toContain('hreflang="en" href="https://statusconcept.site/en/products/lounge/"')
    expect(page).toContain('<title>Sofás e mobiliário lounge de exterior | STATVS</title>')
    expect(renderPage('privacidade', 'pt', context)).toContain('rel="canonical" href="https://statusconcept.site/pt/privacidade/"')
  })

  it('describes a product without JavaScript and in structured data', () => {
    const product = publicProducts.get('bali')
    const page = renderPage('product/bali', 'en', context)
    expect(page).toContain('<noscript><h1>' + product.name)
    expect(page).toContain('content="https://statusconcept.site/social/bali.jpg"')
    const data = JSON.parse(page.match(/<script id="product-json" type="application\/ld\+json">(.*?)<\/script>/)[1])
    expect(data).toMatchObject({ '@type': 'Product', name: product.name, url: 'https://statusconcept.site/en/product/bali/' })
    expect(page).not.toContain('content="noindex')
  })

  it('names the parasols, the samples and the steps of care without JavaScript', () => {
    const plain = (page, lang) => renderPage(page, lang, context).match(/<noscript><h1>(.*?)<\/noscript>/s)[1]
    expect(plain('glatz-parasols', 'en')).toContain('ALEXO®</a>')
    expect(plain('fabric-library', 'pt')).toMatch(/Lead Chiné 3756.*Branco-marfim.*Antracite.*Armani Grey/s)
    expect(plain('after-care', 'pt')).toContain('<h2>Prepare o inverno</h2>')
    expect(plain('about', 'pt').match(/Chamada para a rede fixa nacional/g)).toHaveLength(2)
  })

  it('gives the home and the category pages text and links without JavaScript', () => {
    const home = renderPage('', 'pt', context)
    expect(home).toContain('<noscript><h1>Status Concept · Mobiliário de exterior no Algarve</h1>')
    for (const slug of Object.values(CATEGORY_SLUGS)) expect(home).toContain('href="/pt/products/' + slug + '/"')
    const lounge = renderPage('products/lounge', 'en', context)
    const links = [...lounge.matchAll(/href="\/en\/product\/([^"]+)\/"/g)].map(([, slug]) => productIdFromSlug(decodeURIComponent(slug)))
    expect(links).toEqual(publicSearchProducts.filter(product => product.category === 'lounge').map(product => product.id))
  })

  it('names the not-found page in both languages', () => {
    const page = notFoundPage(html)
    expect(page).toContain('<title>Page not found · Página não encontrada | STATVS</title>')
    expect(page).not.toContain('Outdoor furniture in the Algarve"')
  })

  it('loads in plain Node, as the build does after Vite', () => {
    execFileSync(process.execPath, ['--input-type=module', '-e', 'await import("./scripts/route-pages.mjs")'], { stdio: 'pipe' })
  })

  it('escapes product names in the page and in the data', () => {
    const odd = { id: 'odd', category: 'lounge', name: 'A "B" <script>', copy: ['One & two', ''] }
    const page = renderPage('product/odd', 'en', { ...context, publicProducts: new Map([['odd', odd]]) })
    expect(page).toContain('A &quot;B&quot; &lt;script&gt; · Outdoor furniture | STATVS')
    expect(page).not.toContain('A "B" <script>')
  })

  it('keeps saved pieces and withdrawn products out of search engines and the sitemap', () => {
    const withdrawn = [...productIds].filter(id => !publicProducts.has(id))
    expect(withdrawn.length).toBeGreaterThan(0)
    const urls = sitemapUrls(pages, publicProducts)
    for (const page of ['favorites', ...withdrawn.map(id => 'product/' + encodeURIComponent(id))]) {
      expect(isHidden(page, publicProducts), page).toBe(true)
      expect(urls, page).not.toContain('https://statusconcept.site/en/' + page + '/')
    }
    expect(renderPage('favorites', 'en', context)).toContain('content="noindex,follow"')
    expect(notFoundPage(html)).toContain('content="noindex,follow"')
  })

  it('asks early for the first photograph of a page once the site is open, and never for an old address', () => {
    const photograph = (page, lang) => `<link rel="preload" as="image" href="/${lang}/${page}.webp" />`
    const [old] = [...productIds].filter(id => !publicProducts.has(id))
    for (const page of ['', 'products/lounge', 'product/berlin-armchair']) {
      expect(renderPage(page, 'pt', { ...context, photograph })).toContain(photograph(page, 'pt'))
      expect(renderPage(page, '', { ...context, photograph })).toContain(photograph(page, 'en'))
      expect(renderPage(page, 'pt', { ...context, photograph, closed: true })).not.toContain('as="image"')
    }
    expect(renderPage('product/' + old, 'pt', { ...context, photograph })).not.toContain('as="image"')
  })

  it('brings the first screen of a page in its file, and nothing of the site behind the development screen', () => {
    const opening = (page, lang) => `<div id="opening" inert>${lang} ${page}</div>`
    const preloads = (page, { drawn }) => [drawn ? '<link rel="stylesheet" href="/page.css" />' : '<link rel="preload" as="style" href="/page.css" />']
    const old = Object.keys(retiredPaths)[0]
    for (const page of ['', 'contact', 'product/berlin-armchair']) {
      const open = renderPage(page, 'pt', { ...context, opening, preloads })
      expect(open).toContain(opening(page, 'pt') + '<div id="root"></div>')
      expect(open).toContain('<noscript><style>#opening{display:none}#root{min-height:0}</style></noscript>')
      // Nothing shows before it runs: it comes ahead of the code and the styles, and after the rules of the page.
      const head = open.split('</head>')[0]
      const first = head.indexOf('<script src="/opening.js"></script>')
      expect(first).toBeGreaterThan(head.indexOf('Content-Security-Policy'))
      expect(first).toBeLessThan(Math.min(...['<script type="module"', 'modulepreload', 'rel="stylesheet"', 'as="image"'].map(part => head.indexOf(part)).filter(at => at >= 0)))
      expect(open).toContain('rel="stylesheet" href="/page.css"')
      const behind = renderPage(page, 'pt', { ...context, opening, preloads, closed: true })
      expect(behind).not.toMatch(/id="opening"|opening\.js|rel="stylesheet" href="\/page/)
      expect(behind.replace(/<noscript>.*<\/noscript>/s, '').split('<body>')[1]).toMatch(/^\s*<div id="root"><\/div>\s*<script type="module"/)
    }
    expect(renderPage('product/' + old, 'pt', { ...context, opening, preloads })).not.toMatch(/id="opening"|opening\.js/)
  })

  it('reads the first photograph in the page itself, and leaves the logo and the later ones out', () => {
    const markup = '<header><img src="/logo.png" fetchPriority="high"/></header><main><img src="/a.webp" loading="lazy"/><img src="/b.webp" srcSet="/b-w400.webp 400w, /b.webp 800w" sizes="50vw" fetchPriority="high"/></main>'
    expect(firstPhotograph(markup)).toBe('<link rel="preload" as="image" fetchpriority="high" href="/b.webp" imagesrcset="/b-w400.webp 400w, /b.webp 800w" imagesizes="50vw" />')
    expect(firstPhotograph(markup.replace('sizes="50vw"', 'sizes="50vw" loading="lazy"'))).toBe('')
    expect(firstPhotograph('<main><p>.</p></main>')).toBe('')
  })
  it('asks search engines to stay out of every page while the site is closed, and only then', () => {
    for (const page of ['', 'contact', 'products/lounge', 'product/bali']) {
      expect(renderPage(page, 'en', { ...context, closed: true })).toContain('<meta name="robots" content="noindex,follow" />')
      expect(renderPage(page, 'en', context)).not.toContain('noindex')
    }
    const robots = readFileSync('public/robots.txt', 'utf8')
    expect(robotsText(robots, false)).toContain('Sitemap: https://statusconcept.site/sitemap.xml')
    expect(robotsText(robots, true)).not.toContain('Sitemap')
    expect(robotsText(robots, true)).toContain('User-agent: *\nAllow: /'.replace('\n', robots.includes('\r\n') ? '\r\n' : '\n'))
  })

  it('opens the policy to other addresses only for what is switched on', () => {
    const off = contentPolicy({ accounts: false, enquiryEmail: false }, 'public-key')
    expect(off).not.toContain('https://')
    expect(off).toContain("connect-src 'self';")
    expect(off).toContain("frame-src 'none'")
    const on = contentPolicy({ accounts: true, enquiryEmail: true }, 'public-key')
    expect(on).toContain("script-src 'self' https://challenges.cloudflare.com;")
    expect(on).toContain('frame-src https://challenges.cloudflare.com;')
    expect(on).toContain("connect-src 'self' https://*.supabase.co;")
  })

  it('lets a page load only its own files', () => {
    const page = withPolicies(html)
    expect(page).toContain(SITE_FEATURES.enquiryEmail && ROBOT_CHECK_KEY ? "script-src 'self' https://challenges.cloudflare.com" : "script-src 'self'; ")
    expect(page).toContain("object-src 'none'")
    expect(page).toContain('<meta name="referrer" content="strict-origin-when-cross-origin" />')
    // An inline script would be blocked: only data for search engines may stay in the page.
    for (const [, attributes] of page.matchAll(/<script([^>]*)>/g)) expect(attributes).toMatch(/src=|application\/ld\+json/)
  })

  it('lists every public page once per language in the sitemap', () => {
    const urls = sitemapUrls(pages, publicProducts)
    for (const id of publicProducts.keys()) for (const lang of ['en', 'pt'])
      expect(urls).toContain(`https://statusconcept.site/${lang}/product/${encodeURIComponent(productSlug(id))}/`)
    expect(urls.every(url => url.endsWith('/'))).toBe(true)
    expect(sitemapXml(['https://a.pt/?x=1&y=2/'])).toContain('<loc>https://a.pt/?x=1&amp;y=2/</loc>')
  })

  it('opens an old address of a product under its own name and leads to the new one', () => {
    const renamed = [...productIds].filter(id => productSlug(id) !== id && publicProducts.has(id))
    expect(renamed.length).toBeGreaterThan(10)
    for (const id of renamed) for (const lang of ['en', 'pt']) {
      const old = renderPage('product/' + id, lang, context)
      const current = renderPage('product/' + productSlug(id), lang, context)
      expect(titleOf(old), id).toBe(titleOf(current))
      const address = `https://statusconcept.site/${lang}/product/${productSlug(id)}/`
      expect(old, id).toContain('<link rel="canonical" href="' + address + '" />')
      expect(old, id).not.toContain('noindex')
      expect(plainOf(old), id).toContain(`href="/${lang}/product/${productSlug(id)}/"`)
      expect(sitemapUrls(pages, publicProducts)).not.toContain(`https://statusconcept.site/${lang}/product/${id}/`)
    }
  })

  it('names a piece that is no longer offered, says so, and links to the ones that are', () => {
    const home = titleOf(renderPage('', 'en', context))
    const old = pages.filter(page => page.startsWith('product/') && isHidden(page, publicProducts))
    expect(old.length).toBeGreaterThan(90)
    for (const page of old) for (const lang of ['en', 'pt']) {
      const result = renderPage(page, lang, context)
      expect(titleOf(result), page).not.toBe(home)
      expect(titleOf(result), page).not.toMatch(/local-product|Página inicial/)
      if (result.includes('noindex') && movedProduct(page.slice('product/'.length))?.startsWith('/images#')) {
        expect(plainOf(result), page).toContain(lang === 'pt' ? 'Veja os nossos conjuntos de jantar na página Inspiração.' : 'See our dining sets on the Inspiration page.')
        expect(plainOf(result), page).toMatch(new RegExp(`href="/${lang}/images/#[a-z0-9-]+"`))
      } else if (result.includes('noindex')) {
        expect(plainOf(result), page).toContain(lang === 'pt' ? 'já não faz parte da coleção' : 'no longer in the collection')
        expect(plainOf(result), page).toMatch(new RegExp(`href="/${lang}/products/`))
      }
    }
  })

  it('gives the address, phone and hours of both showrooms without JavaScript', () => {
    for (const page of ['contact', 'about']) for (const lang of ['en', 'pt']) {
      const text = plainOf(renderPage(page, lang, context))
      for (const { address, phone } of SHOWROOMS) for (const fact of [address, phone]) expect(text, page).toContain(fact)
      for (const fact of [CONTACT.email, OPENING.sentence[lang === 'pt' ? 1 : 0]]) expect(text, page).toContain(fact)
    }
    expect(plainOf(notFoundPage(html))).toMatch(/does not exist.*não existe.*\/en\/products\/.*\/pt\/products\//s)
  })

  it('gives the measures, the materials and the category of a product without JavaScript', () => {
    const text = plainOf(renderPage('product/6-burner-black-stainless-steel-gas-barbecue', 'pt', context))
    for (const fact of ['L 110 cm', 'A 119 cm', 'href="/pt/products/outdoor-kitchens/"', '90']) expect(text).toContain(fact)
    expect(plainOf(renderPage('product/lisbon-dining-table', 'en', context))).toContain('166 cm, 226 cm, 284 cm')
    const measured = publicSearchProducts.filter(({ category }) => ['kitchen', 'shade'].includes(category))
    for (const { id } of measured) expect(plainOf(renderPage('product/' + productSlug(id), 'en', context)), id).toContain('<dl>')
    for (const { id } of publicSearchProducts) expect(plainOf(renderPage('product/' + productSlug(id), 'pt', context)), id).not.toMatch(/undefined|\[object|local-product/)
  })

  it('tells search engines where the showrooms are and how a product is reached', () => {
    for (const [lang, word] of [['en', 'Showroom'], ['pt', 'Showroom']]) {
      const page = renderPage('product/athens', lang, context)
      const [house, site, ...stores] = graphOf(page)
      expect(site.alternateName).toContain('Status Concept')
      expect(house.sameAs).toEqual(SOCIAL_PAGES.map(([, url]) => url))
      expect(house.logo).toBe('https://statusconcept.site/favicon.png')
      expect(stores.map(({ geo }) => [geo.latitude, geo.longitude])).toEqual(SHOWROOMS.map(({ position }) => position))
      for (const store of stores) {
        expect(store.name).toContain(word)
        expect(store.image).toMatch(/^https:\/\/statusconcept\.site\/photography\//)
        expect(store.url).toContain(`/${lang}/about/#`)
      }
      expect(jsonOf(page, 'breadcrumbs-json').itemListElement.map(({ name }) => name)).toEqual(lang === 'pt'
        ? ['Produtos', 'Espreguiçadeiras e camas de exterior', 'Espreguiçadeira Athens'] : ['Products', 'Sun loungers & daybeds', 'Athens Sun Lounger'])
    }
    expect(jsonOf(renderPage('products/lounge', 'en', context), 'breadcrumbs-json').itemListElement.map(({ item }) => item))
      .toEqual(['https://statusconcept.site/en/products/', 'https://statusconcept.site/en/products/lounge/'])
    expect(renderPage('contact', 'en', context)).not.toContain('BreadcrumbList')
  })

  it('shares the Quinta do Lago sunset on the homepage in both languages', () => {
    expect(showroomPicture).toBe('/photography/showroom-quinta-sunset-1440.webp')
    for (const locale of ['', 'en', 'pt']) {
      const page = renderPage('', locale, context)
      expect(page).toContain('property="og:image" content="https://statusconcept.site/social/quinta-do-lago-sunset.jpg"')
      expect(page).toContain(locale === 'pt' ? 'Quinta do Lago ao pôr do sol' : 'Quinta do Lago at sunset')
    }
  })

  it('shares each category with a picture of its own', () => {
    const picture = page => renderPage(page, 'en', context).match(/og:image" content="([^"]*)/)[1]
    const categories = Object.values(CATEGORY_SLUGS).map(slug => picture('products/' + slug))
    expect(new Set(categories).size).toBe(6)
    for (const address of categories) expect(address).toMatch(/\/social\/page-products-[a-z-]+\.jpg$/)
    expect(picture('contact')).toBe('https://statusconcept.site/social/quinta-do-lago-sunset.jpg')
    // An old address says "see the ones we have": it shows the category it leads to, or the list of products.
    for (const id of Object.keys(retiredPaths)) expect(picture('product/' + id), id).not.toBe(picture('contact'))
    expect(picture('product/local-product-72fcff5f1b7f')).toMatch(/\/social\/page-products\.jpg$/)
  })
})
