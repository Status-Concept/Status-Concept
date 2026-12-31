// The smaller copies of the material samples in public/materials, for the pickers, the comparison and the Materials page.
//
// Run after adding a sample to src/data/fabrics.js or src/data/tableFinishes.js:  node scripts/generate-sample-copies.mjs
// It makes only the copies that are missing, in public/materials/detail. To make the ones of a sample again, delete them first.
//
// A sample is never enlarged. The strip of the Materials page is up to 2448 px wide, so a new photograph needs at least that.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { fabrics, ropes } from '../src/data/fabrics.js'
import { aluminium, ceramic } from '../src/data/tableFinishes.js'

const ROOT = fileURLToPath(new URL('../public', import.meta.url))
// The weave is shown at one scale in every picker: this cut of a photograph 680 px wide.
const CHIP = { width: 264, height: 120, of: 680 }
let made = 0

for (const { image: strip, sizes } of [...fabrics, ...aluminium, ...ceramic, ...ropes.filter(rope => rope.image)]) {
  for (const src of new Set([strip, ...(sizes || []).map(size => size.image)])) {
    const base = ROOT + src.replace('/materials/', '/materials/detail/').slice(0, -'.webp'.length)
    const original = readFileSync(ROOT + src)
    const { width, height } = await sharp(original).metadata()
    const save = async (suffix, quality, draw) => {
      const file = `${base}-${suffix}.webp`
      if (existsSync(file)) return
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, await draw(sharp(original)).webp({ quality, effort: 6, smartSubsample: true }).toBuffer())
      made += 1
    }
    if (src === strip) for (const size of [680, 1020, 1360, 2448]) {
      if (width < size && !existsSync(`${base}-strip-${size}.webp`)) throw Error(`${src} is ${width} px wide. Its strip needs ${size} px.`)
      await save(`strip-${size}`, 70, image => image.resize(size, size * 6 / 17, { fit: 'cover' }))
    }
    if (/^\/materials\/(fabric|sunbrella)\//.test(src)) for (const density of [1, 2]) {
      const scale = CHIP.of * density / width
      const area = { width: CHIP.width * density, height: CHIP.height * density }
      await save(`chip-${density}x`, density === 1 ? 90 : 70, image => image.resize(CHIP.of * density)
        .extract({ left: Math.round((CHIP.of * density - area.width) / 2), top: Math.round((height * scale - area.height) / 2), ...area }))
    }
    for (const size of src.startsWith('/materials/table/') ? [96, 144] : [64, 224, 400, 680]) {
      if (size < width) await save('w' + size, 92, image => image.resize(size))
    }
  }
}
console.log(`Made ${made} copies.`)
