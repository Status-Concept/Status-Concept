import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { factsFromSheet, readSheet, sheetIds } from './product-facts.mjs'

// Puts the measurements and the seats that the showroom wrote in docs/product-facts.csv on the pages.
// With a mistake in the sheet it says which line, and writes nothing.
//   node scripts/apply-product-facts.mjs [another-sheet.csv] [another-file.js]
const root = fileURLToPath(new URL('../', import.meta.url))
const sheet = path.resolve(process.argv[2] || path.join(root, 'docs', 'product-facts.csv'))
const target = path.resolve(process.argv[3] || path.join(root, 'src', 'data', 'productFacts.generated.js'))

const rows = readSheet(await readFile(sheet, 'utf8'))
const server = await createServer({
  root, configFile: false, appType: 'custom', logLevel: 'error',
  optimizeDeps: { noDiscovery: true, entries: [] }, server: { middlewareMode: true, hmr: false, watch: null },
})
const known = await server.ssrLoadModule('/src/data/productCatalog.js').then(
  ({ publicSearchProducts }) => sheetIds(publicSearchProducts)).finally(() => server.close())
const { facts, problems } = factsFromSheet(rows, known)
if (problems.length) {
  console.error(problems.join('\n') + '\nNada foi escrito.')
  process.exit(1)
}
await writeFile(target, '// Written by scripts/apply-product-facts.mjs from docs/product-facts.csv. Do not edit by hand.\n'
  + `export const productFacts = ${JSON.stringify(facts, null, 2)}\n`)
const all = Object.values(facts)
console.log(`${all.filter(({ dims }) => dims).length} peças com medidas e ${all.filter(({ seats }) => seats).length} com lugares, em ${path.relative(root, target)}.`)
const waiting = rows.filter(row => row.materiais || row.descricao_pt || row.descricao_en).length
if (waiting) console.log(`${waiting} linhas têm também materiais ou descrição, que este programa não usa.`)
