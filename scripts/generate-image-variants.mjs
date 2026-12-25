// Generate the smaller -w copies of every catalogue image under public/product-images, so grids,
// thumbnails and phones fetch small files while the lightbox keeps the full-res original.
// Which widths a picture gets is written once, in copyWidths (src/utils/imageVariants.js).
// Only makes the variants that are missing:
// Git does not keep file dates, so a date says nothing about which picture changed.
//
// Run after adding product images:  node scripts/generate-image-variants.mjs
// To make some again, name them:    node scripts/generate-image-variants.mjs list-covers/bali-v2

import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, dirname, basename, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { isWithdrawnPicture } from '../src/data/discontinuedCatalogueProducts.js'
import { copyWidths, diningWidths } from '../src/utils/imageVariants.js'
import { writeImageWidths } from './generate-image-widths.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'product-images')
const QUALITY = 78

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else yield full
  }
}

const isVariant = (name) => /-w\d+\.webp$/.test(name)

const again = process.argv.slice(2)
const wanted = file => again.some(name => file.replaceAll('\\', '/').endsWith(`/${name}.webp`))

let sources = 0
let generated = 0
let skipped = 0
const failed = []

for await (const file of walk(ROOT)) {
  if (!file.endsWith('.webp') || isVariant(basename(file)) || isWithdrawnPicture('/product-images/' + relative(ROOT, file).replaceAll(sep, '/'))) continue
  sources += 1
  const base = file.slice(0, -'.webp'.length)
  const { width } = await sharp(file).metadata()
  for (const w of copyWidths(relative(ROOT, file).split(sep)[0], width)) {
    const out = `${base}-w${w}.webp`
    if (existsSync(out) && !wanted(file)) { skipped += 1; continue }
    try {
      // Read the whole picture before shrinking it: a transparent WebP that is shrunk while it is
      // read gets a dotted outline around soft floor shadows.
      const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
      await sharp(data, { raw: info }).resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(out)
      generated += 1
    } catch (err) {
      failed.push(`${file}: ${err.message}`)
    }
  }
}

for (const name of Object.keys(diningWidths)) {
  const file = join(ROOT, '..', 'photography', 'dining', name + '.webp')
  const out = file.replace('.webp', '-w800.webp')
  if (!existsSync(out) || wanted(file)) { await sharp(file).resize({ width: 800 }).webp({ quality: QUALITY }).toFile(out); generated += 1 }
}

console.log(`sources: ${sources}, generated: ${generated}, skipped: ${skipped}, failed: ${failed.length}`)
if (failed.length) {
  console.log('FAILED (skipped, not fatal):')
  failed.forEach((f) => console.log('  ' + f))
}
console.log(`widths written: ${await writeImageWidths()}`)
