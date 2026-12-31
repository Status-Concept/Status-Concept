import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'

// GitHub Pages publishes at most 1 GB. Stop well before a deploy would fail.
const MB = 1024 * 1024
const WARN_MB = 850
const LIMIT_MB = 950
// What the site weighs today. A change that adds more than GROWTH_MB has to say so: look for pictures that can be
// smaller and, if the weight is meant, write the new total here.
const AGREED_MB = 565
const GROWTH_MB = 20
// No page needs a picture this heavy. Films are longer, and are not counted here.
const PICTURE_MB = 1.5
const dist = path.resolve('dist')
const folders = new Map()
const heavy = []
let total = 0

for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const file = path.join(entry.parentPath, entry.name)
  const { size } = await stat(file)
  const folder = path.relative(dist, file).split(path.sep).slice(0, -1).slice(0, 2).join('/') || '.'
  folders.set(folder, (folders.get(folder) || 0) + size)
  total += size
  if (size > PICTURE_MB * MB && !file.endsWith('.mp4')) heavy.push(`${path.relative(dist, file)}: ${(size / MB).toFixed(1)} MB`)
}

const megabytes = Math.round(total / MB)
console.log(`dist: ${megabytes} MB (limit ${LIMIT_MB} MB)`)
for (const [folder, size] of [...folders].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`  ${folder}: ${Math.round(size / MB)} MB`)
if (megabytes > LIMIT_MB) {
  console.error('The build is too large for GitHub Pages. Compress or remove images before publishing.')
  process.exitCode = 1
} else if (megabytes > WARN_MB) console.warn(`The build is above ${WARN_MB} MB. Compress images before adding more.`)
if (megabytes > AGREED_MB + GROWTH_MB) {
  console.error(`The site grew from ${AGREED_MB} to ${megabytes} MB. Make the new pictures lighter, or write the new total in scripts/check-dist-size.mjs.`)
  process.exitCode = 1
}
if (heavy.length) {
  console.error(`Too heavy for a page:\n  ${heavy.join('\n  ')}`)
  process.exitCode = 1
}
