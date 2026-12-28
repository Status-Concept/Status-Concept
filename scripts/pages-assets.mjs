import { generateCatalogueOpaque } from './generate-catalogue-opaque.mjs'
import { isWithdrawnSet } from '../src/data/productExclusions.js'
import { isWithdrawnPicture } from '../src/data/discontinuedCatalogueProducts.js'
import { isLeftOut } from '../src/data/leftOutPhotos.js'
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { SITE_FEATURES } from '../src/config/sitePhase.js'
import { archivePath } from '../src/utils/archivePath.js'

// The pictures of products we no longer offer, but for the ones something on the site still names.
// The import kept a folder for each piece of the first catalogue. Many never had a page: nothing names their folder.
// In these folders every file the site uses is named in full: the corrected photographs, the parasols, and the large
// pictures of the first catalogue, which no page opens now. The files stay here, and naming one publishes it again.
const NAMED_IN_FULL = /^\/product-images\/(?:corrections|glatz|hero|hero-minimal)\/.*\.\w+$/

export function withdrawnPictures(site) {
  return file => {
    const picture = file.replaceAll('\\', '/').split('/public')[1] || ''
    const folder = picture.match(/^\/product-images\/catalog\/[^/]+/)?.[0]
    if (folder && !site.includes(folder + '/')) return true
    if (isLeftOut(picture.replace(/-w\d+(?=\.\w+$)/, ''))) return true
    if (!NAMED_IN_FULL.test(picture) && !(picture.startsWith('/product-images/') && isWithdrawnPicture(picture))) return false
    // With the dot after it, or the start of a copy: "10" is not "100".
    const name = picture.replace(/(-w\d+)?\.\w+$/, '')
    return !site.includes(name + '.') && !site.includes(name + '-w')
  }
}

// Keep the source PNGs in public for development. Only the deployed Inspiration
// archive uses WebP. Product galleries, swatches and videos are copied verbatim.
export function pagesAssets() {
  let root, server
  return {
    name: 'statvs-pages-assets',
    apply: 'build',
    config: () => ({
      build: { copyPublicDir: false },
      // A constant lets the build drop the code and the titles of the archive while it is off.
      define: { 'import.meta.env.IMAGE_ARCHIVE': JSON.stringify(SITE_FEATURES.imageArchive), 'import.meta.env.ACCOUNTS': JSON.stringify(SITE_FEATURES.accounts) },
    }),
    configResolved(config) {
      root = config.root
      server = Boolean(config.build.ssr)
    },
    // The browser only finds out about the font when the first text is written, after the code has run.
    // Most of the text uses these two weights, so every page asks for them at once.
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle }) => ['300', '400'].map(weight => {
        const font = Object.keys(bundle).find(file => file.includes(`outfit-latin-${weight}-normal`) && file.endsWith('.woff2'))
        if (!font) throw new Error('No font file for weight ' + weight)
        return { tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: '/' + font }, injectTo: 'head' }
      }),
    },
    async writeBundle({ dir }, bundle) {
      // The pages drawn during the build (scripts/opening-pages.mjs) need no pictures of their own.
      if (server) return
      const source = path.join(root, 'public')
      const unused = withdrawnPictures(Object.values(bundle).map(file => String(file.code ?? file.source)).join('\n'))
      const archive = 'status-concept-images'
      for (const entry of await readdir(source)) {
        if (entry !== archive) {
          await cp(path.join(source, entry), path.join(dir, entry), { recursive: true, filter: src => path.basename(src) !== 'catalogue-opaque' && !unused(src) && !isWithdrawnSet({ src: path.basename(src) }) })
        }
      }
      await generateCatalogueOpaque(source, dir)
      if (!SITE_FEATURES.imageArchive) return
      const records = JSON.parse(await readFile(path.join(root, 'src/data/statusConceptPublicImages.json'), 'utf8'))
      const output = path.join(dir, archive)
      await mkdir(output, { recursive: true })
      const queue = records.filter(record => !isWithdrawnSet(record))
      async function worker() {
        while (queue.length) {
          const record = queue.pop()
          const input = path.resolve(source, '.' + decodeURIComponent(record.src))
          if (!input.startsWith(path.join(source, archive) + path.sep)) throw new Error('Invalid archive path')
          const image = sharp(await readFile(input))
          const original = await image.metadata()
          const { data, info } = await image.webp({ quality: 94, effort: 3 }).toBuffer({ resolveWithObject: true })
          if (info.width !== original.width || info.height !== original.height) throw new Error(record.id)
          await writeFile(path.join(dir, archivePath(record.id)), data)
        }
      }
      const prepared = queue.length
      await Promise.all(Array.from({ length: 3 }, worker))
      console.log('Prepared ' + prepared + ' full-resolution archive images for Pages.')
    },
  }
}
