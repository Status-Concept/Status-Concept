import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'

// GitHub Pages publishes at most 1 GB. Stop well before a deploy would fail.
const MB = 1024 * 1024
const WARN_MB = 850
const LIMIT_MB = 950
const dist = path.resolve('dist')
const folders = new Map()
let total = 0

for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const file = path.join(entry.parentPath, entry.name)
  const { size } = await stat(file)
  const folder = path.relative(dist, file).split(path.sep).slice(0, -1).slice(0, 2).join('/') || '.'
  folders.set(folder, (folders.get(folder) || 0) + size)
  total += size
}

const megabytes = Math.round(total / MB)
console.log(`dist: ${megabytes} MB (limit ${LIMIT_MB} MB)`)
for (const [folder, size] of [...folders].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`  ${folder}: ${Math.round(size / MB)} MB`)
if (megabytes > LIMIT_MB) {
  console.error('The build is too large for GitHub Pages. Compress or remove images before publishing.')
  process.exitCode = 1
} else if (megabytes > WARN_MB) console.warn(`The build is above ${WARN_MB} MB. Compress images before adding more.`)
