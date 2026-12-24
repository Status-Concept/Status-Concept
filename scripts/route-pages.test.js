// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SITE_FEATURES } from '../src/config/sitePhase'
import { catalogueAliases } from '../src/data/catalogueAliases'
import { publicSearchProducts, routableProducts } from '../src/data/productCatalog'
import { productIdFromSlug, productSlug } from '../src/utils/productSlugs'
import { CATEGORY_SLUGS } from '../src/utils/categoryPaths'
import { PAGE_TITLES } from '../src/utils/siteMetadata'
import { contentPolicy, isHidden, listPages, notFoundPage, pageModules, renderPage, robotsText, sitemapUrls, sitemapXml, withPolicies } from './route-pages.mjs'

const app = readFileSync('src/App.jsx', 'utf8')
const html = readFileSync('index.html', 'utf8')
const publicProducts = new Map(publicSearchProducts.map(product => [product.id, product]))
const productIds = new Set([...catalogueAliases.keys(), ...routableProducts.map(product => product.id)])
const pages = listPages(productIds)
const context = { html, publicProducts, socialImages: new Map([['bali', '/social/bali.jpg']]) }
const switchedOff = SITE_FEATURES.accounts ? [] : ['login', 'register', 'registar', 'reset-password', 'cliente']

// path → page file, read from the routes themselves.
const imports = new Map([...app.matchAll(/const (\w+) = lazyPage\(\(\) => import\('\.\/pages\/([\w-]+)'\)\)/g)].map(([, name, file]) => [name, file]))
const routes = [...app.matchAll(/path=\{`\$\{prefix\}\/([\w-]+)[^`]*`\} element=\{(?:SITE_FEATURES\.\w+ \? )?<(\w+)/g)]
  .map(([, path, element]) => ({ path, file: imports.get(element) }))
  // Development pages, and the holding page shown while a feature is switched off.
  .filter(({ path, file }) => path !== 'colour-preview' && file !== 'FuturePhase')

describe('static route pages', () => {
  it('has a page for every route in App.jsx, with the code that route loads', () => {
    expect(routes.length).toBeGreaterThan(12)
    for (const { path, file } of routes) {
      if (switchedOff.includes(path)) continue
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
    expect(page).toContain('<title>Mobiliário lounge de exterior | STATVS</title>')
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

  it('gives the home and the category pages text and links without JavaScript', () => {
    const home = renderPage('', 'pt', context)
    expect(home).toContain('<noscript><h1>Mobiliário de exterior no Algarve</h1>')
    for (const slug of Object.values(CATEGORY_SLUGS)) expect(home).toContain('href="/pt/products/' + slug + '/"')
    const lounge = renderPage('products/lounge', 'en', context)
    const links = [...lounge.matchAll(/href="\/en\/product\/([^"]+)\/"/g)].map(([, slug]) => productIdFromSlug(decodeURIComponent(slug)))
    expect(links).toEqual(publicSearchProducts.filter(product => product.category === 'lounge').map(product => product.id))
  })

  it('names the not-found page in both languages', () => {
    const page = notFoundPage(html)
    expect(page).toContain('<title>Page not found · Página não encontrada | STATVS</title>')
    expect(page).not.toContain('Outdoor furniture specialists · Algarve"')
  })

  it('loads in plain Node, as the build does after Vite', () => {
    execFileSync(process.execPath, ['--input-type=module', '-e', 'await import("./scripts/route-pages.mjs")'], { stdio: 'pipe' })
  })

  it('escapes product names in the page and in the data', () => {
    const odd = { id: 'odd', name: 'A "B" <script>', copy: ['One & two', ''] }
    const page = renderPage('product/odd', 'en', { ...context, publicProducts: new Map([['odd', odd]]) })
    expect(page).toContain('A &quot;B&quot; &lt;script&gt; | STATVS')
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

  it('names the first photograph of the homepage once the site is open, and nowhere else', () => {
    expect(renderPage('', 'en', context)).toContain('<link rel="preload" as="image" fetchpriority="high" href="/photography/hero-terrace-lisbon-miami-1920.webp"')
    expect(renderPage('', 'en', { ...context, closed: true })).not.toContain('as="image"')
    expect(renderPage('products', 'en', context)).not.toContain('as="image"')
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
    expect(page).toContain("script-src 'self'; ")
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
})
