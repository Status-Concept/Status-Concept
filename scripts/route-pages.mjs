import { ROBOT_CHECK_KEY, SITE_FEATURES } from '../src/config/sitePhase.js'
import { heroImages } from '../src/data/homeHero.js'
import { CATEGORY_SLUGS } from '../src/utils/categoryPaths.js'
import { ACCOUNT_TITLES, PAGE_DESCRIPTIONS, PAGE_TITLES, CATEGORY_TITLES, DESCRIPTIONS, alternatePaths, productText, origin } from '../src/utils/siteMetadata.js'
import { productName, productSchema, productSummary, productTitle } from '../src/utils/productPage.js'
import { ptTaglines } from '../src/data/productCopyPt.js'
import { publicPhoto } from '../src/data/listCovers.js'
import { productIdFromSlug, productSlug } from '../src/utils/productSlugs.js'

// The page file behind each address. Keep these aligned with the routes in App.jsx:
// route-pages.test.js compares the two.
export const pageModules = {
  products: 'status-concept-products', product: 'status-concept-product-detail', images: 'status-concept-images',
  'glatz-parasols': 'status-concept-glatz', projects: 'status-concept-projects', 'after-care': 'status-concept-aftercare',
  about: 'status-concept-about', contact: 'status-concept-contact', 'fabric-library': 'fabric-library',
  favorites: 'status-concept-favorites', privacy: 'status-concept-legal', privacidade: 'status-concept-legal',
  cookies: 'status-concept-legal', terms: 'status-concept-legal',
  // Personal pages: none of them belongs in a search engine.
  ...(SITE_FEATURES.accounts && {
    login: 'Login', register: 'Register', registar: 'Register', 'reset-password': 'ResetPassword', cliente: 'client/ClientLayout',
    'cliente/perfil': 'client/ClientProfile', 'cliente/favoritos': 'client/ClientFavorites',
  }),
}

export const LOCALES = ['', 'en', 'pt']

// Query strings share the same shell. Real files let GitHub Pages serve deep links with HTTP 200.
export function listPages(productIds) {
  return ['', 'products', ...Object.values(CATEGORY_SLUGS).map(slug => 'products/' + slug),
    ...Object.keys(pageModules).filter(page => page !== 'products' && page !== 'product'),
    // An old address keeps a page of its own, which opens the product at the new one.
    ...new Set(Array.from(productIds).flatMap(id => [productSlug(id), id]).map(slug => `product/${encodeURIComponent(slug)}`))]
}

export function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function productOf(page, publicProducts) {
  if (!page.startsWith('product/')) return undefined
  const slug = decodeURIComponent(page.slice('product/'.length))
  const id = productIdFromSlug(slug)
  return productSlug(id) === slug ? publicProducts.get(id) : undefined
}

// Saved pieces belong to one visitor, and withdrawn products only answer old links.
export function isHidden(page, publicProducts) {
  return page === 'favorites' || Object.hasOwn(ACCOUNT_TITLES, '/' + page) || (page.startsWith('product/') && !productOf(page, publicProducts))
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
// files, plus the database while accounts are on and the check against robots while the form emails enquiries.
// The development server needs inline code, so it goes without.
export function contentPolicy({ accounts, enquiryEmail } = SITE_FEATURES, robotCheck = ROBOT_CHECK_KEY) {
  const check = enquiryEmail && robotCheck ? 'https://challenges.cloudflare.com' : ''
  return ["default-src 'self'", `script-src 'self' ${check}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
    "font-src 'self' data:", `connect-src 'self' ${accounts ? 'https://*.supabase.co' : ''}`, "worker-src 'self' blob:",
    `frame-src ${check || "'none'"}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'"]
    .map(rule => rule.trim()).join('; ')
}
export const withPolicies = html => html.replace(/<meta charset="[^"]*" ?\/?>/, tag => tag
  + '<meta http-equiv="Content-Security-Policy" content="' + contentPolicy() + '" />'
  + '<meta name="referrer" content="strict-origin-when-cross-origin" />')

/** robots.txt names the sitemap only when there is one. */
export const robotsText = (text, closed) => closed ? text.replace(/\n*Sitemap: .*\n?/g, '\n') : text

export function notFoundPage(html) {
  const title = 'Page not found · Página não encontrada | STATVS'
  return html.replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + 'This address does not exist. Este endereço não existe.')
    .replace('</head>', '<meta name="robots" content="noindex,follow" /></head>')
}

function structuredProduct(product, pt, url) {
  const photo = publicPhoto(product)
  return JSON.stringify(productSchema(product, pt, { url, image: photo ? origin + photo : undefined, ptTaglines })).replaceAll('<', '\\u003c')
}

// Readers without JavaScript, some search engines and assistants included, still get the page's name, its
// summary and a way to the products.
function plainContent(page, lang, { heading, description, publicProducts }) {
  const pt = lang === 'pt'
  const link = (to, text) => '<li><a href="/' + lang + '/' + to + '/">' + escapeHtml(text) + '</a></li>'
  const list = items => '<ul>' + items.join('') + '</ul>'
  const category = Object.keys(CATEGORY_SLUGS).find(key => 'products/' + CATEGORY_SLUGS[key] === page)
  const pieces = category ? [...publicProducts.values()].filter(product => product.category === category) : []
  return '<noscript><h1>' + escapeHtml(heading) + '</h1><p>' + escapeHtml(description) + '</p>'
    + (pieces.length ? list(pieces.map(product => link('product/' + encodeURIComponent(productSlug(product.id)), productName(product, pt)))) : '')
    + '<nav>' + list([...Object.entries(CATEGORY_SLUGS).map(([key, slug]) => link('products/' + slug, CATEGORY_TITLES[key][pt ? 1 : 0])),
      link('about', PAGE_TITLES['/about'][pt ? 1 : 0]), link('contact', PAGE_TITLES['/contact'][pt ? 1 : 0])]) + '</nav></noscript>'
}

// The largest picture of the first screen: the browser asks for it before the code arrives.
const [first] = heroImages
const firstPhotograph = '<link rel="preload" as="image" fetchpriority="high" href="' + first.src + '" imagesrcset="' + first.srcSet + '" imagesizes="' + first.sizes + '" />'

// `closed`: the site is still behind the development screen, so no page asks to be listed.
export function renderPage(page, locale, { html, publicProducts, socialImages, preloads = () => [], closed = false }) {
  const pt = locale === 'pt'
  const lang = pt ? 'pt' : 'en'
  const product = productOf(page, publicProducts)
  const links = alternatePaths('/' + page)
  const label = product ? productName(product, pt) : (PAGE_TITLES['/' + page] || PAGE_TITLES['/'])[pt ? 1 : 0]
  const text = product ? productText(product, pt, ptTaglines) : ''
  const description = product ? productSummary(product, pt, ptTaglines) : PAGE_DESCRIPTIONS['/' + page]?.[pt ? 1 : 0] || DESCRIPTIONS[lang]
  const title = escapeHtml(product ? productTitle(product, pt) : label) + ' | STATVS'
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
    // Behind the development screen it would be downloaded for nothing.
    page || closed ? '' : firstPhotograph,
    closed || isHidden(page, publicProducts) ? '<meta name="robots" content="noindex,follow" />' : '',
    product ? '<script id="product-json" type="application/ld+json">' + structuredProduct(product, pt, links[lang]) + '</script>' : '',
  ]
  const content = product ? '<noscript><h1>' + escapeHtml(label) + '</h1>' + (text ? '<p>' + escapeHtml(text) + '</p>' : '')
    + '<img src="' + picture + '" alt="' + escapeHtml(label) + '" width="1200" height="630" />'
    + '<p><a href="/' + lang + '/contact/">' + (pt ? 'Contactar o showroom' : 'Contact the showroom') + '</a></p></noscript>'
    : plainContent(page, lang, { heading: label, description, publicProducts })
  return html.replace('<html lang="en">', pt ? '<html lang="pt-PT">' : '<html lang="en">')
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + escapeHtml(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta property="og:locale" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'pt_PT' : 'en_GB'))
    .replace(/(<meta property="og:locale:alternate" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'en_GB' : 'pt_PT'))
    .replace('<div id="root"></div>', () => '<div id="root"></div>' + content)
    .replace('</head>', () => tags.join('\n') + '</head>')
}
