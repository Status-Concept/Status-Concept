// Regenerate the responsive previews from an extracted StatusConcept Materials 4K archive.
// node scripts/generate-material-detail.mjs "<folder containing index.html>" --check
// Omit --check to write the WebP copies. The supplier originals and furniture stay untouched.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { fabrics, ropes } from '../src/data/fabrics.js'
import { aluminium, ceramic } from '../src/data/tableFinishes.js'

const [folder, flag] = process.argv.slice(2)
if (!folder || (flag && flag !== '--check')) throw Error('Provide the extracted materials folder and optionally --check')
const root = fileURLToPath(new URL('../public/', import.meta.url))
const archive = resolve(folder)
const { images } = JSON.parse(await readFile(join(archive, 'Reference/provenance.json'), 'utf8'))
const items = [...fabrics, ...aluminium, ...ceramic, ...ropes.filter(r => r.image)]
const strips = new Set(items.map(item => item.image))
const sources = items.flatMap(item => (item.sizes || [item]).map(sample => sample.image))
const hash = data => createHash('sha256').update(data).digest('hex')
let count = 0

// Derive output paths from catalogue entries. A similar name or another diameter is never a substitute.
for (const src of sources) {
  const entry = images.find(image => new URL(image.source).pathname === src)
  if (!entry || hash(await readFile(join(root, src))) !== entry.sourceSHA256) throw Error('Missing or changed source ' + src)
  const file = resolve(archive, entry.master)
  if (relative(archive, file).startsWith('..') || !file.startsWith(archive)) throw Error('Invalid master path')
  const png = await readFile(file)
  if (hash(png) !== entry.masterSHA256) throw Error('Master does not match the record for ' + src)
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const view = () => sharp(data, { raw: info })
  const base = join(root, src.replace('/materials/', '/materials/detail/').slice(0, -5))
  if (!flag) await mkdir(dirname(base), { recursive: true })
  const save = async (suffix, image, quality, effort = 4) => {
    const target = base + '-' + suffix + '.webp'
    const bytes = await image.webp({ quality, effort, smartSubsample: true }).toBuffer()
    if (flag) {
      if (!bytes.equals(await readFile(target))) throw Error('Different preview ' + target)
    } else await writeFile(target, bytes)
    count++
  }
  if (strips.has(src)) {
    for (const width of [680, 1360, 2448]) {
      await save('strip-' + width, view().resize(width, width * 6 / 17, { fit: 'cover', position: 'centre' }), width === 680 ? 89 : 87)
    }
  }
  if (entry.category === 'fabric') {
    // Measure the centre cut in original pixels so a higher DPI never changes the scale of the weave.
    const { sourceWidth: w, sourceHeight: h } = entry
    for (const d of [1, 2, 3]) {
      const crop = { left: (w - 264) * d / 2, top: (h - 120) * d / 2, width: 264 * d, height: 120 * d }
      await save('chip-' + d + 'x', view().resize(w * d, h * d).extract(crop), d === 1 ? 96 : 92, d === 1 ? 5 : 4)
    }
  }
  const table = src.startsWith('/materials/table/')
  if (table) await save('w144', view().resize(144, 144), 93)
  for (const width of (table ? [96, 680] : [64, 224, 400, 680])) {
    await save('w' + width, view().resize(width), width <= 224 ? 95 : 92, 5)
  }
  await save('w1360', view().resize(1360), 91)
  await save('zoom', view(), 92)
}
console.log(`${flag ? 'Verified' : 'Wrote'} ${count} WebP previews for ${sources.length} materials.`)
