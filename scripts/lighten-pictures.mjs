// Saves again the photographs that weigh more than a page should ask for, at the same size in pixels.
// It starts at quality 90, where nothing can be told apart, and goes lower only while the file is above
// its limit. A picture already under the limit is left as it is, so running it twice changes nothing.
//
// Run after adding photographs:  node scripts/lighten-pictures.mjs
import { closeSync, openSync, readdirSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const FOLDERS = ['public/product-images', 'public/photography', 'src/assets/images/kitchen']
// The transparent originals of the studio photographs: the build puts them on white, with its own quality.
const SOURCES = /product-images\/studio\//
const QUALITIES = [90, 88, 86, 84, 82, 80, 78, 76]
// Above 1700 px a picture serves large screens and the enlarged view.
export const weightLimit = width => (width > 1700 ? 625_000 : 435_000)

export const photographs = () => FOLDERS
  .flatMap(folder => readdirSync(folder, { recursive: true }).map(file => join(folder, file).replaceAll('\\', '/')))
  .filter(file => file.endsWith('.webp') && !SOURCES.test(file))

/** WebP keeps lossless pictures in a chunk of their own. They weigh five times more for the same photograph. */
export function isLossless(file) {
  const start = Buffer.alloc(64)
  const handle = openSync(file)
  readSync(handle, start, 0, start.length, 0)
  closeSync(handle)
  return start.includes('VP8L')
}

export async function isHeavy(file) {
  const { size } = statSync(file)
  // Opening the thousands of small files would be slow and change nothing.
  if (size < 150_000) return false
  return isLossless(file) || (size > weightLimit(0) && size > weightLimit((await sharp(readFileSync(file)).metadata()).width))
}

async function lighten(file) {
  // Windows does not let a file be written while sharp still has it open, so sharp gets its contents.
  const { data, info } = await sharp(readFileSync(file)).raw().toBuffer({ resolveWithObject: true })
  for (const quality of QUALITIES) {
    const photo = await sharp(data, { raw: info }).webp({ quality, smartSubsample: quality >= 84, effort: 6 }).toBuffer()
    if (photo.length <= weightLimit(info.width) || quality === QUALITIES.at(-1)) return { photo, quality }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  for (const file of photographs()) {
    if (!await isHeavy(file)) continue
    const before = statSync(file).size
    const { photo, quality } = await lighten(file)
    writeFileSync(file, photo)
    console.log(`${file}: ${Math.round(before / 1000)} -> ${Math.round(photo.length / 1000)} kB (quality ${quality})`)
  }
}
