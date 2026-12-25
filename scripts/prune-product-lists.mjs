// Take out of the generated lists the products that no page opens any more: every visitor downloads them.
// productIds.test.js says when this is needed. Run: node scripts/prune-product-lists.mjs

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { isWithdrawnPicture } from '../src/data/discontinuedCatalogueProducts.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const server = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { productIdsInUse, prunedLists } = await server.ssrLoadModule('/src/data/productIdsInUse.js')
  const ids = productIdsInUse()
  for (const name of prunedLists) {
    const file = path.join(root, 'src', 'data', name)
    const text = await readFile(file, 'utf8')
    // One product a line, starting with its id.
    const kept = text.split('\n').filter(line => {
      const id = line.match(/^\s+"([^"]+)"/)?.[1]
      return !id || ids.has(id)
    }).join('\n')
    await writeFile(file, kept)
    console.log(`${name}: ${text.split('\n').length - kept.split('\n').length} old products removed.`)
  }
  // The cut-outs are listed by picture.
  const file = path.join(root, 'src', 'data', 'studioPhotos.generated.js')
  const lines = (await readFile(file, 'utf8')).split('\n')
  await writeFile(file, lines.filter(line => !isWithdrawnPicture(line.match(/^\s+"([^"]+)"/)?.[1] || '')).join('\n'))
} finally {
  await server.close()
}
