import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// The pictures of the categories on the homepage and on Products that were made for them. The whole picture is kept in
// docs/photography/originals; this makes the four web copies of each. A new picture takes a new name, because browsers
// keep the old one for hours.
//
// Run after adding one:  node scripts/import-category-photography.mjs
const pictures = ['category-lounge-v1', 'category-dining-v1', 'category-tables-v1', 'category-sunloungers-v1', 'category-shade-v1', 'category-kitchens-v1']
const originals = new URL('../docs/photography/originals/', import.meta.url)
const web = new URL('../public/photography/', import.meta.url)

for (const name of pictures) {
  const original = await readFile(new URL(`${name}.webp`, originals))
  for (const width of [480, 800, 1200, 1440]) {
    const copy = new URL(`${name}-${width}.webp`, web)
    const { height, size } = await sharp(original).resize({ width, withoutEnlargement: true }).webp({ quality: 88 }).toFile(fileURLToPath(copy))
    console.log(`${name}-${width}: ${width} x ${height}, ${size} bytes`)
  }
}
