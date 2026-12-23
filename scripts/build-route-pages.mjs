import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { createServer } from 'vite'
import { CATEGORY_SLUGS } from '../src/utils/categoryPaths.js'
import { PAGE_DESCRIPTIONS, PAGE_TITLES, DESCRIPTIONS, alternatePaths, productDescription, productText, origin } from '../src/utils/siteMetadata.js'
import { ptTaglines } from '../src/data/productCopyPt.js'
import { listCover, publicPhoto } from '../src/data/listCovers.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = path.join(root, 'dist')
const html = await readFile(path.join(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(path.join(dist, '.vite/manifest.json'), 'utf8'))
const server = await createServer({
  root, configFile: false, appType: 'custom', logLevel: 'error',
  optimizeDeps: { noDiscovery: true, entries: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
})
const productIds = new Set()
const publicProducts = new Map()
try {
  const { routableProducts, publicSearchProducts } = await server.ssrLoadModule('/src/data/productCatalog.js')
  const { catalogueAliases } = await server.ssrLoadModule('/src/data/catalogueAliases.js')
  for (const id of catalogueAliases.keys()) productIds.add(id)
  for (const product of publicSearchProducts) publicProducts.set(product.id, product)
  for (const product of routableProducts) productIds.add(product.id)
  for (const name of ['bali', 'florida', 'berlin']) {
    const collection = await server.ssrLoadModule(`/src/data/${name}Collection.js`)
    const retiredIds = collection[`retired${name[0].toUpperCase()}${name.slice(1)}ProductIds`]
    for (const id of retiredIds) productIds.add(id)
  }
} finally {
  await server.close()
}

// Link previews need a JPEG of a known size. Products keep their whole photograph on white.
const social = path.join(dist, 'social')
await mkdir(social, { recursive: true })
await sharp(path.join(root, 'public/photography/showroom-quinta-1440.webp'))
  .resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(social, 'default.jpg'))
const socialImages = new Map()
for (const product of publicProducts.values()) {
  const photo = listCover(product.id) || publicPhoto(product)
  if (!photo) continue
  const file = encodeURIComponent(product.id) + '.jpg'
  await sharp(path.join(dist, photo)).flatten({ background: '#ffffff' })
    .resize(1200, 630, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: 82 }).toFile(path.join(social, file))
  socialImages.set(product.id, '/social/' + file)
}

// Keep these entry pages aligned with routesFor in App.jsx. Query strings share
// the same shell. Real files let GitHub Pages serve deep links with HTTP 200.
const pages = ['', 'products', ...Object.values(CATEGORY_SLUGS).map(slug => 'products/' + slug), 'images', 'glatz-parasols', 'projects',
  'after-care', 'about', 'contact', 'privacy',
  'privacidade', 'cookies', 'terms', 'fabric-library', 'favorites',
  ...Array.from(productIds, (id) => `product/${encodeURIComponent(id)}`)]
// A page's code is only requested once the app has started. Naming it here lets the
// browser fetch both together. Keep these files aligned with the imports in App.jsx.
const pageModules = {
  products: 'status-concept-products', product: 'status-concept-product-detail', images: 'status-concept-images',
  'glatz-parasols': 'status-concept-glatz', projects: 'status-concept-projects', 'after-care': 'status-concept-aftercare',
  about: 'status-concept-about', contact: 'status-concept-contact', 'fabric-library': 'fabric-library',
  favorites: 'status-concept-favorites', privacy: 'status-concept-legal', privacidade: 'status-concept-legal',
  cookies: 'status-concept-legal', terms: 'status-concept-legal',
}
function preloads(page) {
  const files = new Set()
  const visit = key => {
    const chunk = manifest[key]
    if (!chunk) throw new Error('No build output for ' + key)
    if (files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.css?.forEach(file => files.add(file))
    chunk.imports?.forEach(visit)
  }
  visit('src/App.jsx')
  if (page) visit('src/pages/' + pageModules[page.split('/')[0]] + '.jsx')
  return [...files].filter(file => !html.includes(file)).map(file => file.endsWith('.css')
    ? '<link rel="preload" as="style" crossorigin href="/' + file + '" />' : '<link rel="modulepreload" crossorigin href="/' + file + '" />')
}
const urls = new Set()
function escape(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
function renderPage(page, locale) {
  const pt = locale === 'pt'
  const lang = pt ? 'pt' : 'en'
  const product = publicProducts.get(decodeURIComponent(page.slice(8)))
  const links = alternatePaths('/' + page)
  const hidden = page === 'favorites' || (page.startsWith('product/') && !product)
  if (locale && !hidden) urls.add(links[lang])
  const label = (pt && product?.ptName) || product?.name || PAGE_TITLES['/' + page]?.[pt ? 1 : 0] || (pt ? 'Mobiliário de exterior no Algarve' : 'Outdoor Furniture Specialists · Algarve')
  const text = product ? productText(product, pt, ptTaglines) : ''
  const description = product ? productDescription(label, pt, text) : PAGE_DESCRIPTIONS['/' + page]?.[pt ? 1 : 0] || DESCRIPTIONS[lang]
  const title = escape(label) + ' | STATVS'
  const tags = [
    '<link rel="canonical" href="' + escape(links[lang]) + '" />',
    '<link rel="alternate" hreflang="en" href="' + escape(links.en) + '" />',
    '<link rel="alternate" hreflang="pt-PT" href="' + escape(links.pt) + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + escape(links.en) + '" />',
    '<meta property="og:url" content="' + escape(links[lang]) + '" />',
    '<meta property="og:image" content="' + origin + escape(socialImages.get(product?.id) || '/social/default.jpg') + '" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="' + escape(label) + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...preloads(page),
    hidden ? '<meta name="robots" content="noindex,follow" />' : '',
    product ? '<script id="product-json" type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org','@type':'Product',name:label,url:links[lang],sku:product.sku || undefined,image:publicPhoto(product) ? origin+publicPhoto(product) : undefined}).replaceAll('<','\\u003c') + '</script>' : ''
  ]
  // Readers without JavaScript, some search engines included, still get the product.
  const content = product ? '<noscript><h1>' + escape(label) + '</h1>' + (text ? '<p>' + escape(text) + '</p>' : '')
    + '<img src="' + escape(socialImages.get(product.id) || '/social/default.jpg') + '" alt="' + escape(label) + '" width="1200" height="630" />'
    + '<p><a href="/' + lang + '/contact/">' + (pt ? 'Contactar o showroom' : 'Contact the showroom') + '</a></p></noscript>' : ''
  return html.replace('<html lang="en">',pt ? '<html lang="pt-PT">' : '<html lang="en">')
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_,prefix) => prefix + escape(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_,prefix) => prefix + title)
    .replace(/(<meta property="og:locale" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'pt_PT' : 'en_GB'))
    .replace(/(<meta property="og:locale:alternate" content=")[^"]*/, (_, prefix) => prefix + (pt ? 'en_GB' : 'pt_PT'))
    .replace('<div id="root"></div>', () => '<div id="root"></div>' + content)
    .replace('</head>', () => tags.join('\n') + '</head>')
}
let count = 0
for (const locale of ['', 'en', 'pt']) {
  for (const page of pages) {
    const directory = path.resolve(dist, locale, page)
    const relative = path.relative(dist, directory)
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Invalid route: ${page}`)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), renderPage(page, locale))
    count++
  }
}
await writeFile(path.join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + [...urls].map(url => '<url><loc>' + escape(url) + '</loc></url>').join('') + '</urlset>')
await writeFile(path.join(dist, '404.html'), html.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>'))
await writeFile(path.join(dist, '.nojekyll'), '')
await rm(path.join(dist, '.vite'), { recursive: true })
console.log(`Generated ${count} static route entry pages and the not-found shell.`)
