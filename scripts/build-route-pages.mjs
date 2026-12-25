import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { createServer } from 'vite'
import { listCover, publicPhoto } from '../src/data/listCovers.js'
import { pagePicture, pagePictures, showroomPicture } from '../src/data/pagePictures.js'
import { CATEGORY_SLUGS } from '../src/utils/categoryPaths.js'
import { SUPPORTED_LANGS, withLang } from '../src/utils/language.js'
import { firstPhotograph, openPages, openingOf } from './opening-pages.mjs'
import { LOCALES, isHidden, listPages, notFoundPage, pageModules, renderPage, robotsText, sitemapUrls, sitemapXml, withPolicies } from './route-pages.mjs'
import { SITE_FEATURES } from '../src/config/sitePhase.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = path.join(root, 'dist')
const html = withPolicies(await readFile(path.join(dist, 'index.html'), 'utf8'))
const manifest = JSON.parse(await readFile(path.join(dist, '.vite/manifest.json'), 'utf8'))
const closed = SITE_FEATURES.developmentGate
// Behind the development screen nothing of a page is asked for or shown before it.
const site = closed ? null : await openPages(root)
const server = await createServer({
  root, configFile: false, appType: 'custom', logLevel: 'error',
  optimizeDeps: { noDiscovery: true, entries: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
})
const productIds = new Set()
const publicProducts = new Map()
const withdrawn = new Map()
const lists = new Map()
let movedTo, sheetOf
try {
  const { routableProducts, publicSearchProducts } = await server.ssrLoadModule('/src/data/productCatalog.js')
  const { movedProduct, pageProduct } = await server.ssrLoadModule('/src/data/productPages.js')
  const { catalogueAliases } = await server.ssrLoadModule('/src/data/catalogueAliases.js')
  const { retiredPaths } = await server.ssrLoadModule('/src/data/productSheets.js')
  const { diningPool, refineProductResults } = await server.ssrLoadModule('/src/utils/productList.js')
  movedTo = movedProduct
  const { getProductFacets } = await server.ssrLoadModule('/src/data/productTaxonomy.js')
  // The materials a piece is filtered by, for the ones without a list of their own.
  sheetOf = id => ({ ...pageProduct(id), materialFamilies: getProductFacets(publicProducts.get(id)).materialFamilies })
  for (const product of publicSearchProducts) publicProducts.set(product.id, product)
  for (const product of routableProducts) if (!publicProducts.has(product.id)) withdrawn.set(product.id, product)
  for (const id of [...catalogueAliases.keys(), ...routableProducts.map(({ id }) => id), ...Object.keys(retiredPaths)]) productIds.add(id)
  // The same pieces, in the same way, as the list of each category on the site.
  for (const category of Object.keys(CATEGORY_SLUGS)) {
    // The dining list shows the pieces of some sets on their own; the sets have a tab.
    const pool = category === 'dining' ? [...diningPool(publicSearchProducts, ''), ...publicSearchProducts] : publicSearchProducts
    lists.set(category, [...new Set(refineProductResults(pool, { category }).map(({ id }) => id))].filter(id => publicProducts.has(id)))
  }
} finally {
  await server.close()
}

// Link previews need a JPEG of a known size. Products keep their whole photograph on white.
const social = path.join(dist, 'social')
await mkdir(social, { recursive: true })
const wide = (photo, file) => sharp(path.join(root, photo.startsWith('/') ? 'public' + photo : photo))
  .resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(dist, file))
await wide(showroomPicture, '/social/default.jpg')
await Promise.all(Object.entries(pagePictures).map(([page, photo]) => wide(photo, pagePicture(page))))
const socialImages = new Map()
for (const product of publicProducts.values()) {
  const photo = listCover(product.id) || publicPhoto(product)
  if (!photo) continue
  const file = encodeURIComponent(product.id) + '.jpg'
  await sharp(path.join(dist, photo)).flatten({ background: '#ffffff' })
    .resize(1200, 630, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: 82 }).toFile(path.join(social, file))
  socialImages.set(product.id, '/social/' + file)
}

const pages = listPages(productIds)
// A page's code is only requested once the app has started. Naming it here lets the
// browser fetch both together.
function preloads(page, { drawn, pt }) {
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
  if (pt) visit('src/data/portuguese.js')
  if (page) visit('src/pages/' + pageModules[page.split('/')[0]] + '.jsx')
  return [...files].filter(file => !html.includes(file)).map(file => file.endsWith('.css')
    // The first screen in the file needs its styles before it shows.
    ? `<link rel="${drawn ? 'stylesheet' : 'preload" as="style'}" crossorigin href="/${file}" />` : '<link rel="modulepreload" crossorigin href="/' + file + '" />')
}
const photographs = new Map()
const openings = new Map()
if (site) for (const page of pages.filter(page => !isHidden(page, publicProducts))) for (const lang of SUPPORTED_LANGS) {
  const markup = await site.pageMarkup(withLang('/' + page, lang))
  photographs.set(lang + '/' + page, firstPhotograph(markup))
  openings.set(lang + '/' + page, openingOf(markup, lang === 'pt' && site.inPortuguese))
}
let count = 0
for (const locale of LOCALES) {
  for (const page of pages) {
    const directory = path.resolve(dist, locale, page)
    const relative = path.relative(dist, directory)
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Invalid route: ${page}`)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), renderPage(page, locale, { html, publicProducts, withdrawn, movedTo, sheetOf, piecesOf: category => lists.get(category), socialImages, preloads, photograph: (page, lang) => photographs.get(lang + '/' + page) || '', opening: (page, lang) => openings.get(lang + '/' + page) || '', closed }))
    count++
  }
}
if (!closed) await writeFile(path.join(dist, 'sitemap.xml'), sitemapXml(sitemapUrls(pages, publicProducts)))
const robots = path.join(dist, 'robots.txt')
await writeFile(robots, robotsText(await readFile(robots, 'utf8'), closed))
await writeFile(path.join(dist, '404.html'), notFoundPage(html))
await writeFile(path.join(dist, '.nojekyll'), '')
await rm(path.join(dist, '.vite'), { recursive: true })
console.log(`Generated ${count} static route entry pages and the not-found shell.`)
