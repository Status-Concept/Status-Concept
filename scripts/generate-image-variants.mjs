// Generate downscaled -w400 and -w800 webp variants for every catalogue image
// under public/product-images, so grids and thumbnails fetch small files while
// the lightbox keeps the full-res original. Pictures wider than 1900 px also get a -w1600 copy.
// Only makes the variants that are missing:
// Git does not keep file dates, so a date says nothing about which picture changed.
//
// Run after adding product images:  node scripts/generate-image-variants.mjs
// To make some again, name them:    node scripts/generate-image-variants.mjs list-covers/bali-v2

import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { writeImageWidths } from './generate-image-widths.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'product-images')
const WIDTHS = [400, 800]
// src/utils/imageVariants.js uses the same limit.
const WIDE = 1900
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
  if (!file.endsWith('.webp') || isVariant(basename(file))) continue
  sources += 1
  const base = file.slice(0, -'.webp'.length)
  const { width } = await sharp(file).metadata()
  for (const w of width > WIDE ? [...WIDTHS, 1600] : WIDTHS) {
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

console.log(`sources: ${sources}, generated: ${generated}, skipped: ${skipped}, failed: ${failed.length}`)
if (failed.length) {
  console.log('FAILED (skipped, not fatal):')
  failed.forEach((f) => console.log('  ' + f))
}
console.log(`widths written: ${await writeImageWidths()}`)
