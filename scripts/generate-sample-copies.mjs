// Small copies of the material samples, for the pickers on the product pages.
//
// A fabric is shown there at its real size, a piece of the weave in a small box, so its copy
// (-chip) is the centre of the photograph and not a smaller photograph: that would shrink the weave.
// A table top or a frame colour is a 46 px square: its copy (-w96) is the whole sample, smaller.
//
// Run after adding or changing a sample:  node scripts/generate-sample-copies.mjs
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = fileURLToPath(new URL('../public/materials/', import.meta.url))
// The widest box is 217 px and the tallest 90 px (.fabric-texture in src/styles/finishes.css).
const CHIP = { width: 264, height: 120 }
const originals = folder => readdirSync(join(ROOT, folder))
  .filter(file => file.endsWith('.webp') && !/-(?:w\d+|chip)\.webp$/.test(file)).map(file => join(ROOT, folder, file))

for (const file of ['fabric', 'sunbrella'].flatMap(originals)) {
  const { width, height } = await sharp(file).metadata()
  const area = { left: Math.round((width - CHIP.width) / 2), top: Math.round((height - CHIP.height) / 2), ...CHIP }
  writeFileSync(file.replace('.webp', '-chip.webp'), await sharp(file).extract(area).webp({ quality: 82, effort: 6 }).toBuffer())
}
for (const file of originals('table')) {
  writeFileSync(file.replace('.webp', '-w96.webp'), await sharp(file).resize({ width: 96 }).webp({ quality: 82, effort: 6 }).toBuffer())
}
