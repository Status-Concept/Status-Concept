import { CATEGORY_SLUGS } from '../src/utils/categoryPaths.js'
import { PAGE_DESCRIPTIONS, PAGE_TITLES, DESCRIPTIONS, alternatePaths, productDescription, productText, origin } from '../src/utils/siteMetadata.js'
import { ptTaglines } from '../src/data/productCopyPt.js'
import { publicPhoto } from '../src/data/listCovers.js'

// The page file behind each address. Keep these aligned with the routes in App.jsx:
// route-pages.test.js compares the two.
export const pageModules = {
  products: 'status-concept-products', product: 'status-concept-product-detail', images: 'status-concept-images',
  'glatz-parasols': 'status-concept-glatz', projects: 'status-concept-projects', 'after-care': 'status-concept-aftercare',
  about: 'status-concept-about', contact: 'status-concept-contact', 'fabric-library': 'fabric-library',
  favorites: 'status-concept-favorites', privacy: 'status-concept-legal', privacidade: 'status-concept-legal',
  cookies: 'status-concept-legal', terms: 'status-concept-legal',
}

export const LOCALES = ['', 'en', 'pt']

// Query strings share the same shell. Real files let GitHub Pages serve deep links with HTTP 200.
export function listPages(productIds) {
  return ['', 'products', ...Object.values(CATEGORY_SLUGS).map(slug => 'products/' + slug),
    ...Object.keys(pageModules).filter(page => page !== 'products' && page !== 'product'),
    ...Array.from(productIds, id => `product/${encodeURIComponent(id)}`)]
}

export function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

const productOf = (page, publicProducts) => page.startsWith('product/')
  ? publicProducts.get(decodeURIComponent(page.slice('product/'.length))) : undefined

// Saved pieces belong to one visitor, and withdrawn products only answer old links.
export function isHidden(page, publicProducts) {
  return page === 'favorites' || (page.startsWith('product/') && !productOf(page, publicProducts))
}

export function sitemapUrls(pages, publicProducts) {
  const urls = new Set()
  for (const locale of LOCALES.filter(Boolean)) {
    for (const page of pages) if (!isHidden(page, publicProducts)) urls.add(alternatePaths('/' + page)[locale])
  }
  return [...urls]
}

export function sitemapXml(urls) {
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + urls.map(url => '<url><loc>' + escapeHtml(url) + '</loc></url>').join('') + '</urlset>'
}

// GitHub Pages sends no headers of our own, so the pages carry the policies a <meta> can hold: only our own
// files, plus the database when accounts are on. The development server needs inline code, so it goes without.
const POLICY = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self' https://*.supabase.co", "worker-src 'self' blob:", "frame-src 'none'",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ')
export const withPolicies = html => html.replace(/<meta charset="[^"]*" ?\/?>/, tag => tag
  + '<meta http-equiv="Content-Security-Policy" content="' + POLICY + '" />'
  + '<meta name="referrer" content="strict-origin-when-cross-origin" />')

/** robots.txt names the sitemap only when there is one. */
export const robotsText = (text, closed) => closed ? text.replace(/\n*Sitemap: .*\n?/g, '\n') : text

export function notFoundPage(html) {
  return html.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>')
}

function structuredProduct(product, label, url) {
  const photo = publicPhoto(product)
  return JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: label, url,
    sku: product.sku || undefined, image: photo ? origin + photo : undefined }).replaceAll('<', '\\u003c')
}

// `closed`: the site is still behind the development screen, so no page asks to be listed.
export function renderPage(page, locale, { html, publicProducts, socialImages, preloads = () => [], closed = false }) {
  const pt = locale === 'pt'
  const lang = pt ? 'pt' : 'en'
  const product = productOf(page, publicProducts)
  const links = alternatePaths('/' + page)
  const label = (pt && product?.ptName) || product?.name || PAGE_TITLES['/' + page]?.[pt ? 1 : 0] || (pt ? 'Mobiliário de exterior no Algarve' : 'Outdoor Furniture Specialists · Algarve')
  const text = product ? productText(product, pt, ptTaglines) : ''
  const description = product ? productDescription(label, pt, text) : PAGE_DESCRIPTIONS['/' + page]?.[pt ? 1 : 0] || DESCRIPTIONS[lang]
  const title = escapeHtml(label) + ' | STATVS'
  const picture = escapeHtml(socialImages.get(product?.id) || '/social/default.jpg')
  const tags = [
    '<link rel="canonical" href="' + escapeHtml(links[lang]) + '" />',
    '<link rel="alternate" hreflang="en" href="' + escapeHtml(links.en) + '" />',
    '<link rel="alternate" hreflang="pt-PT" href="' + escapeHtml(links.pt) + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + escapeHtml(links.en) + '" />',
    '<meta property="og:url" content="' + escapeHtml(links[lang]) + '" />',
    '<meta property="og:image" content="' + origin + picture + '" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="' + escapeHtml(label) + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...preloads(page),
    closed || isHidden(page, publicProducts) ? '<meta name="robots" content="noindex,follow" />' : '',
    product ? '<script id="product-json" type="application/ld+json">' + structuredProduct(product, label, links[lang]) + '</script>' : '',
  ]
  // Readers without JavaScript, some search engines included, still get the product.
  const content = product ? '<noscript><h1>' + escapeHtml(label) + '</h1>' + (text ? '<p>' + escapeHtml(text) + '</p>' : '')
    + '<img src="' + picture + '" alt="' + escapeHtml(label) + '" width="1200" height="630" />'
    + '<p><a href="/' + lang + '/contact/">' + (pt ? 'Contactar o showroom' : 'Contact the showroom') + '</a></p></noscript>' : ''
  return html.replace('<html lang="en">', pt ? '<html lang="pt-PT">' : '<html lang="en">')
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + escapeHtml(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta property="og:locale" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'pt_PT' : 'en_GB'))
    .replace(/(<meta property="og:locale:alternate" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'en_GB' : 'pt_PT'))
    .replace('<div id="root"></div>', () => '<div id="root"></div>' + content)
    .replace('</head>', () => tags.join('\n') + '</head>')
}
