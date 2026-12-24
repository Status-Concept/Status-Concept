import { useEffect } from 'react'
import { SITE_FEATURES } from '../config/sitePhase'
import { useLocation } from 'react-router-dom'
import { getLangFromPath, stripLangFromPath } from '../utils/language'
import { excludedRattanIds } from '../data/productExclusions'
import { productIdFromSlug } from '../utils/productSlugs'
import { searchText } from '../utils/searchText'

import { categoryFromPath } from '../utils/categoryPaths'
import { ACCOUNT_TITLES, PAGE_DESCRIPTIONS, PAGE_TITLES, DESCRIPTIONS, alternatePaths, collectionDescription, collectionTitle, productDescription } from '../utils/siteMetadata'

const titleizeSlug = (value) => value
  .split('-')
  .filter(Boolean)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ')

export default function RouteMetadata() {
  const location = useLocation()
  // Keep the head in sync after a client-side navigation or language change.

  useEffect(() => {
    const lang = getLangFromPath(location.pathname)
    const path = stripLangFromPath(location.pathname).replace(/\/$/, '') || '/'
    const params = new URLSearchParams(location.search)
    const query = searchText(params.get('q'))
    const category = categoryFromPath(path)
    let pageTitle, collectionText

    if (path === '/products' && query) pageTitle = lang === 'pt' ? `Pesquisa: ${query}` : `Search: ${query}`
    else if (category && params.get('browse') === 'collections') pageTitle = lang === 'pt' ? 'Coleções' : 'Collections'
    else if (category) {
      // A collection page shares its category with others, so the collection names it.
      const collection = (params.get('collection') || '').trim().replace(/^florida-dining$/, 'florida').replace(/^berlin-modular$/, 'berlin')
      if (/^[a-z0-9-]{2,40}$/.test(collection)) {
        pageTitle = collectionTitle(titleizeSlug(collection), category, lang === 'pt')
        collectionText = collectionDescription(titleizeSlug(collection), category, lang === 'pt')
      } else pageTitle = PAGE_TITLES[path][lang === 'pt' ? 1 : 0]
    }
    else if (import.meta.env.DEV && path === '/colour-preview') pageTitle = lang === 'pt' ? 'Pré-visualização de cores' : 'Colour Preview'
    else if (path.startsWith('/product/')) {
      const slug = path.slice('/product/'.length)
      if (!excludedRattanIds.has(productIdFromSlug(slug))) pageTitle = titleizeSlug(slug)
    }
    else pageTitle = PAGE_TITLES[path]?.[lang === 'pt' ? 1 : 0]

    const title = `${pageTitle || (lang === 'pt' ? 'Página não encontrada' : 'Page Not Found')} | STATVS`
    const description = collectionText || (path.startsWith('/product/') && pageTitle ? productDescription(pageTitle, lang === 'pt') : PAGE_DESCRIPTIONS[path]?.[lang === 'pt' ? 1 : 0] || DESCRIPTIONS[lang])
    const links = alternatePaths(path)
    const hidden = !pageTitle || query || ['/favorites', '/colour-preview', ...Object.keys(ACCOUNT_TITLES)].includes(path)
    const updateTag = (selector, tag, attributes) => {
      const node = document.querySelector(selector) || document.createElement(tag)
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value))
      if (!node.isConnected) document.head.appendChild(node)
    }
    updateTag('meta[name=robots]', 'meta', { name: 'robots', content: hidden || SITE_FEATURES.developmentGate ? 'noindex,follow' : 'index,follow' })
    updateTag('link[rel=canonical]', 'link', { rel: 'canonical', href: links[lang] })
    for (const [locale, href] of Object.entries(links)) {
      const hreflang = locale === 'pt' ? 'pt-PT' : 'en'
      updateTag('link[hreflang="' + hreflang + '"]', 'link', { rel: 'alternate', hreflang, href })
    }
    updateTag('link[hreflang="x-default"]', 'link', { rel: 'alternate', hreflang: 'x-default', href: links.en })
    const share = (property, content) => updateTag('meta[property="' + property + '"]', 'meta', { property, content })
    share('og:url', links[lang])
    share('og:image', new URL('/social/default.jpg', links.en).href)
    share('og:image:alt', pageTitle || 'STATVS')
    document.getElementById('product-json')?.remove()
    let current = true
    if (path.startsWith('/product/')) {
      Promise.all([import('../data/productCatalog'), import('../data/productCopyPt'), import('../data/listCovers'), import('../utils/productPage')]).then(([{ publicSearchProducts, routableProducts }, { ptTaglines }, { publicPhoto }, { productName, productSchema, productSummary, productTitle }]) => {
        if (!current) return
        const id = productIdFromSlug(path.slice('/product/'.length))
        const sameId = item => item.id === id
        const product = publicSearchProducts.find(sameId)
        // A withdrawn product keeps its name. An address nobody made has none to show.
        const known = product || routableProducts.find(sameId)
        const pt = lang === 'pt'
        const name = known ? productName(known, pt) : (pt ? 'Produto não encontrado' : 'Product not found')
        const label = (known ? productTitle(known, pt) : name) + ' | STATVS'
        document.title = label
        document.querySelector('meta[property="og:title"]')?.setAttribute('content', label)
        share('og:image:alt', name)
        if (!product) {
          document.querySelector('meta[name=robots]').content = 'noindex,follow'
          return
        }
        // scripts/build-route-pages.mjs makes one of these for each product with a photograph.
        if (publicPhoto(product)) share('og:image', new URL('/social/' + encodeURIComponent(product.id) + '.jpg', links.en).href)
        const copy = productSummary(product, pt, ptTaglines)
        document.querySelector('meta[name="description"]')?.setAttribute('content', copy)
        document.querySelector('meta[property="og:description"]')?.setAttribute('content', copy)
        const schema = document.createElement('script')
        schema.id = 'product-json'
        schema.type = 'application/ld+json'
        const photo = publicPhoto(product)
        schema.textContent = JSON.stringify(productSchema(product, pt, { url: links[lang], image: photo ? new URL(photo, links[lang]).href : undefined, ptTaglines }))
        document.head.appendChild(schema)
      }).catch(() => {}) // Not loaded: the general title stays, and the page says what went wrong.
    }
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en'
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'pt' ? 'pt_PT' : 'en_GB')
    document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', lang === 'pt' ? 'en_GB' : 'pt_PT')
    return () => { current = false }
  }, [location.pathname, location.search])

  return null
}
