import { ROBOT_CHECK_KEY, SITE_FEATURES } from '../src/config/sitePhase.js'
import { CATEGORY_SLUGS, categoryFromPath } from '../src/utils/categoryPaths.js'
import { ACCOUNT_TITLES, PAGE_DESCRIPTIONS, PAGE_TITLES, CATEGORY_TITLES, DESCRIPTIONS, alternatePaths, listMetadata, origin } from '../src/utils/siteMetadata.js'
import { withLang } from '../src/utils/language.js'
import { plainFacts } from '../src/utils/plainFacts.js'
import { breadcrumbs, siteSchema } from '../src/utils/structuredData.js'
import { pagePicture, pictureAlt } from '../src/data/pagePictures.js'
import { CONTACT, OPENING, SHOWROOMS, callCost } from '../src/data/showrooms.js'
import { careSteps } from '../src/data/careSteps.js'
import { fabricLabel, finishLibrary } from '../src/data/fabrics.js'
import { finishName } from '../src/data/finishNames.js'
import { aluminium, ceramic } from '../src/data/tableFinishes.js'
import { pageTitle, productName, productSchema, productSummary, productText } from '../src/utils/productPage.js'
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

const slugOf = page => page.startsWith('product/') ? decodeURIComponent(page.slice('product/'.length)) : ''

function productOf(page, publicProducts) {
  const slug = slugOf(page)
  const id = productIdFromSlug(slug)
  return slug && productSlug(id) === slug ? publicProducts.get(id) : undefined
}

/**
 * What an address that is not in use says: where it leads, and which piece it was.
 * `product` is the piece on sale at the new address. Without it, the piece is no longer offered.
 */
function oldAddress(page, { publicProducts, withdrawn = new Map(), movedTo = () => null }) {
  const slug = slugOf(page)
  if (!slug || productOf(page, publicProducts)) return null
  const target = movedTo(slug)
  const id = productIdFromSlug(target?.startsWith('/product/') ? target.slice('/product/'.length).split('?')[0] : slug)
  const product = target ? publicProducts.get(id) : undefined
  const piece = withdrawn.get(id)
  const category = CATEGORY_SLUGS[piece?.category]
  return { product, piece, target: target || (category ? '/products/' + category : '/products') }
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
  const text = 'This address does not exist. Este endereço não existe.'
  const links = [['/en/', 'Home'], ['/en/products/', 'Products'], ['/en/contact/', 'Contact'], ['/pt/', 'Início'], ['/pt/products/', 'Produtos'], ['/pt/contact/', 'Contacto']]
  return html.replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + text)
    .replace('<div id="root"></div>', () => '<div id="root"></div><noscript><h1>Page not found · Página não encontrada</h1><p>' + text + '</p>'
      + list(links.map(([href, name]) => '<li>' + anchor(href, name) + '</li>')) + '</noscript>')
    .replace('</head>', '<meta name="robots" content="noindex,follow" /></head>')
}

function structuredProduct(product, pt, url) {
  const photo = publicPhoto(product)
  return productSchema(product, pt, { url, image: photo ? origin + photo : undefined, ptTaglines })
}

const list = items => '<ul>' + items.join('') + '</ul>'
const anchor = (href, text) => '<a href="' + escapeHtml(href) + '">' + escapeHtml(text) + '</a>'
const jsonScript = (data, id) => '<script' + (id ? ' id="' + id + '"' : '') + ' type="application/ld+json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>'

/** Address, phone, hours and email, for the pages that are about them. */
function plainShowrooms(pt) {
  const language = pt ? 1 : 0
  return SHOWROOMS.map(({ name, address, phone, maps }) => '<h2>' + (pt ? 'Showroom ' : '') + escapeHtml(name) + (pt ? '' : ' showroom') + '</h2><p>' + escapeHtml(address) + '<br />'
    + anchor('tel:' + phone.replaceAll(' ', ''), phone) + ' (' + callCost(phone, pt) + ')<br />' + anchor(maps, pt ? 'Como chegar' : 'Directions') + '</p>').join('')
    + '<p>' + OPENING.sentence[language] + ' ' + OPENING.sunday[language] + '</p>'
    + '<p>Email: ' + anchor(CONTACT.emailHref, CONTACT.email) + '<br />WhatsApp: ' + anchor('https://wa.me/' + CONTACT.whatsapp, CONTACT.mobile) + '</p>'
}

/** A product as its page shows it: the text, the picture, the measures and the materials, and the way to its category. */
function plainProduct(product, pt, { name, text, picture, facts, moved }) {
  const lang = pt ? 'pt' : 'en'
  return '<noscript><h1>' + escapeHtml(name) + '</h1>' + (text ? '<p>' + escapeHtml(text) + '</p>' : '')
    + (moved ? '<p>' + (pt ? 'Este endereço mudou: ' : 'This address has changed: ') + anchor(withLang(moved, lang), name) + '</p>' : '')
    + '<img src="' + picture + '" alt="' + escapeHtml(name) + '" width="1200" height="630" />'
    + (facts.length ? '<dl>' + facts.map(([label, value]) => '<dt>' + escapeHtml(label) + '</dt><dd>' + escapeHtml(value) + '</dd>').join('') + '</dl>' : '')
    + '<p>' + anchor(withLang('/products/' + CATEGORY_SLUGS[product.category], lang), CATEGORY_TITLES[product.category][pt ? 1 : 0]) + '</p>'
    + '<p>' + anchor(withLang('/contact', lang), pt ? 'Contactar o showroom' : 'Contact the showroom') + '</p></noscript>'
}

/** What the care page explains, step by step. */
const plainCare = pt => careSteps.map(step => step[pt ? 1 : 0]).map(([title, text]) => '<h2>' + escapeHtml(title) + '</h2><p>' + escapeHtml(text) + '</p>').join('')

/** The names of the samples on the Materials page. */
const plainMaterials = pt => [
  [pt ? 'Tecidos' : 'Fabrics', finishLibrary.fabric.map(({ name, manufacturer, code }) => [manufacturer, fabricLabel(name), code].filter(Boolean).join(' '))],
  [pt ? 'Cordas' : 'Ropes', finishLibrary.rope.map(({ name }) => finishName(name, pt))],
  [pt ? 'Alumínio' : 'Aluminium', aluminium.map(finish => pt ? finish.pt : finish.name)],
  [pt ? 'Tampos em cerâmica' : 'Ceramic table tops', ceramic.map(({ name }) => name)],
].map(([title, names]) => '<h2>' + title + '</h2>' + list(names.map(name => '<li>' + escapeHtml(name) + '</li>'))).join('')

// Readers without JavaScript, some search engines and assistants included, still get the page's name, its
// summary and a way to the products.
function plainContent(page, lang, { heading, description, publicProducts, piecesOf, target }) {
  const pt = lang === 'pt'
  const link = (to, text) => '<li><a href="/' + lang + '/' + to + '/">' + escapeHtml(text) + '</a></li>'
  const category = page === 'glatz-parasols' ? 'shade' : categoryFromPath('/' + page)
  const pieces = category ? piecesOf(category).map(id => publicProducts.get(id)) : []
  return '<noscript><h1>' + escapeHtml(heading) + '</h1><p>' + escapeHtml(description) + '</p>'
    + (target ? '<p>' + anchor(withLang(target, lang), target.startsWith('/images#') ? (pt ? 'Ver os conjuntos de jantar' : 'See the dining sets') : pt ? 'Ver as peças atuais' : 'See the current pieces') + '</p>' : '')
    + (page === 'contact' || page === 'about' ? plainShowrooms(pt) : page === 'after-care' ? plainCare(pt) : page === 'fabric-library' ? plainMaterials(pt) : '')
    + (pieces.length ? list(pieces.map(product => link('product/' + encodeURIComponent(productSlug(product.id)), productName(product, pt)))) : '')
    + '<nav>' + list([...Object.entries(CATEGORY_SLUGS).map(([key, slug]) => link('products/' + slug, CATEGORY_TITLES[key][pt ? 1 : 0])),
      ...['about', 'contact', 'glatz-parasols', 'fabric-library', 'after-care', 'cookies', 'terms'].map(to => link(to, PAGE_TITLES['/' + to][pt ? 1 : 0]))]) + '</nav></noscript>'
}

// `closed`: the site is still behind the development screen, so no page asks to be listed.
// `photograph` gives the request for the largest picture of the first screen, so that it does not wait for the code.
// `opening` gives the first screen drawn, to show while the code arrives (scripts/opening-pages.mjs).
// `withdrawn`, `movedTo`, `piecesOf` and `sheetOf` come from the catalogue: see build-route-pages.mjs.
export function renderPage(page, locale, { html, publicProducts, withdrawn, movedTo, piecesOf = () => [], sheetOf = () => null, socialImages, preloads = () => [], photograph = () => '', opening = () => '', closed = false }) {
  const pt = locale === 'pt'
  const lang = pt ? 'pt' : 'en'
  const language = pt ? 1 : 0
  const old = oldAddress(page, { publicProducts, withdrawn, movedTo })
  const product = productOf(page, publicProducts) || old?.product
  // An address that only changed its name says which one is in use now.
  const path = old?.product ? '/product/' + productSlug(product.id) : '/' + page
  const links = alternatePaths(path)
  const list = old && !old.piece ? new URL(old.target, origin) : null
  const listCategory = list && (categoryFromPath(list.pathname) || list.searchParams.get('cat'))
  const listTitle = list && listMetadata(listCategory, list.searchParams, pt).title
  const label = product || old?.piece ? productName(product || old.piece, pt) : listTitle || (PAGE_TITLES[path] || PAGE_TITLES['/'])[language]
  const text = product ? productText(product, pt, ptTaglines) : ''
  const toSets = old?.target.startsWith('/images#')
  const description = product ? productSummary(product, pt, ptTaglines)
    : toSets ? (pt ? 'Veja os nossos conjuntos de jantar na página Inspiração.' : 'See our dining sets on the Inspiration page.')
      : old ? (pt ? 'Esta peça já não faz parte da coleção. Veja as que temos hoje.' : 'This piece is no longer in the collection. See the ones we have today.')
        : PAGE_DESCRIPTIONS[path]?.[language] || DESCRIPTIONS[lang]
  const title = escapeHtml(product || old?.piece ? pageTitle(product || old.piece, pt) : label) + ' | STATVS'
  const picture = escapeHtml(socialImages.get(product?.id) || pagePicture(old ? ['/products', CATEGORY_SLUGS[old.piece?.category || listCategory]].filter(Boolean).join('/') : path))
  const steps = breadcrumbs(path, pt, product && { category: product.category, name: label })
  // Behind the development screen, nothing of the site may show before it.
  const drawn = closed || old ? '' : opening(page, lang)
  const tags = [
    '<link rel="canonical" href="' + escapeHtml(links[lang]) + '" />',
    '<link rel="alternate" hreflang="en" href="' + escapeHtml(links.en) + '" />',
    '<link rel="alternate" hreflang="pt-PT" href="' + escapeHtml(links.pt) + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + escapeHtml(links.en) + '" />',
    '<meta property="og:url" content="' + escapeHtml(links[lang]) + '" />',
    '<meta property="og:image" content="' + origin + picture + '" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="' + escapeHtml(pictureAlt(picture, label, pt)) + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...preloads(page, { drawn: Boolean(drawn), pt }),
    drawn ? '<noscript><style>#opening{display:none}#root{min-height:0}</style></noscript>' : '',
    closed || (isHidden(page, publicProducts) && !old?.product) ? '<meta name="robots" content="noindex,follow" />' : '',
    jsonScript(siteSchema(pt)),
    steps ? jsonScript(steps, 'breadcrumbs-json') : '',
    product ? jsonScript(structuredProduct(product, pt, links[lang]), 'product-json') : '',
  ]
  // Asked for ahead of all the code of the site: the page shows nothing before the small file runs, and the
  // photograph is what a visitor waits for next. Behind the development screen it would be downloaded for
  // nothing, and an old address opens another page.
  const first = (drawn ? '<script src="/opening.js"></script>\n    ' : '') + (closed || old ? '' : photograph(page, lang))
  const content = product
    ? plainProduct(product, pt, { name: label, text, picture, facts: plainFacts({ ...product, ...sheetOf(product.id) }, pt), moved: old && old.target })
    : plainContent(page, lang, { heading: label, description, publicProducts, piecesOf, target: old?.target })
  return html.replace('<html lang="en">', pt ? '<html lang="pt-PT">' : '<html lang="en">')
    .replace(/<title>.*?<\/title>/, () => first + '<title>' + title + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + escapeHtml(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta property="og:locale" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'pt_PT' : 'en_GB'))
    .replace(/(<meta property="og:locale:alternate" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'en_GB' : 'pt_PT'))
    .replace('<div id="root"></div>', () => drawn + '<div id="root"></div>' + content)
    .replace('</head>', () => tags.join('\n') + '</head>')
}
