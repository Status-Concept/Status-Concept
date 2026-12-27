import { useEffect, useRef } from 'react'
import { SITE_FEATURES } from '../config/sitePhase'
import { useLocation } from 'react-router-dom'
import { getLangFromPath, stripLangFromPath } from '../utils/language'
import { pagePicture, pictureAlt } from '../data/pagePictures'
import { categoryFromPath, isListingPath } from '../utils/categoryPaths'
import { portuguese } from '../utils/portuguese'
import { productIdFromSlug } from '../utils/productSlugs'
import { ACCOUNT_TITLES, PAGE_DESCRIPTIONS, PAGE_TITLES, DESCRIPTIONS, alternatePaths, listMetadata } from '../utils/siteMetadata'
import { searchText } from '../utils/searchText'
import { breadcrumbs } from '../utils/structuredData'

export default function RouteMetadata() {
  const location = useLocation()
  const arriving = useRef(true)
  // Keep the head in sync after a client-side navigation or language change.

  useEffect(() => {
    const lang = getLangFromPath(location.pathname)
    const path = stripLangFromPath(location.pathname).replace(/\/$/, '') || '/'
    const pt = lang === 'pt'
    const params = new URLSearchParams(location.search)
    const category = categoryFromPath(path)
    // Its real name comes with the catalogue, below. Until then the page keeps the title it arrived with.
    const isProduct = path.startsWith('/product/')
    let pageTitle, listText
    if (isListingPath(path) && PAGE_TITLES[path]) ({ title: pageTitle, description: listText } = listMetadata(category, params, pt))
    else if (import.meta.env.DEV && path === '/colour-preview') pageTitle = pt ? 'Pré-visualização de cores' : 'Colour preview'
    else pageTitle = PAGE_TITLES[path]?.[pt ? 1 : 0]
    const query = isListingPath(path) && searchText(params.get('q'))

    const title = `${pageTitle || (pt ? 'Página não encontrada' : 'Page not found')} | STATVS`
    const description = listText || PAGE_DESCRIPTIONS[path]?.[pt ? 1 : 0] || DESCRIPTIONS[lang]
    const links = alternatePaths(path)
    const hidden = (!pageTitle && !isProduct) || query || ['/favorites', '/colour-preview', ...Object.keys(ACCOUNT_TITLES)].includes(path)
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
    const sharePicture = (picture, label) => {
      share('og:image', new URL(picture, links.en).href)
      share('og:image:alt', pictureAlt(picture, label, pt))
    }
    share('og:url', links[lang])
    const structured = (id, data) => {
      document.getElementById(id)?.remove()
      if (data) document.head.appendChild(Object.assign(document.createElement('script'), { id, type: 'application/ld+json', textContent: JSON.stringify(data) }))
    }
    const describe = (label, text) => {
      document.title = label
      document.querySelector('meta[name="description"]')?.setAttribute('content', text)
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', label)
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', text)
    }
    const showGeneral = () => {
      describe(title, description)
      sharePicture(pagePicture(path), pageTitle || 'STATVS')
      structured('product-json')
      structured('breadcrumbs-json', breadcrumbs(path, pt))
    }
    let current = true
    const first = arriving.current
    arriving.current = false
    if (!isProduct) showGeneral()
    else {
      Promise.all([import('../data/productCatalog'), import('../data/listCovers'), import('../utils/productPage')]).then(([{ publicSearchProducts, routableProducts }, { publicPhoto }, { productName, productSchema, productSummary, productTitle }]) => {
        if (!current) return
        const { ptTaglines } = portuguese()
        const id = productIdFromSlug(path.slice('/product/'.length))
        const sameId = item => item.id === id
        const product = publicSearchProducts.find(sameId)
        // A withdrawn product keeps its name. An address nobody made has none to show.
        const known = product || routableProducts.find(sameId)
        const name = known ? productName(known, pt) : (pt ? 'Produto não encontrado' : 'Product not found')
        const label = (known ? productTitle(known, pt) : name) + ' | STATVS'
        const photo = product && publicPhoto(product)
        describe(label, product ? productSummary(product, pt, ptTaglines) : DESCRIPTIONS[lang])
        // scripts/build-route-pages.mjs makes one of these for each product with a photograph.
        sharePicture(photo ? '/social/' + encodeURIComponent(product.id) + '.jpg' : pagePicture(path), name)
        structured('product-json', product && productSchema(product, pt, { url: links[lang], image: photo ? new URL(photo, links[lang]).href : undefined, ptTaglines }))
        structured('breadcrumbs-json', product && breadcrumbs(path, pt, { category: product.category, name }))
        if (!product) document.querySelector('meta[name=robots]').content = 'noindex,follow'
      }).catch(() => {
        // Not loaded: the page itself says what went wrong. The title of the page before this one would be wrong here.
        if (current && !first) describe((pt ? 'Produto' : 'Product') + ' | STATVS', DESCRIPTIONS[lang])
      })
    }
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en'
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'pt' ? 'pt_PT' : 'en_GB')
    document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', lang === 'pt' ? 'en_GB' : 'pt_PT')
    return () => { current = false }
  }, [location.pathname, location.search])

  return null
}
