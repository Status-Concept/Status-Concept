import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'
import { origin } from '../src/utils/siteMetadata.js'
import { productSlug } from '../src/utils/productSlugs.js'
import { byImportance, keepAnswers, readSheet, writeSheet } from './product-facts.mjs'

// Lists the products whose page shows no measurements, materials or description,
// so the owner can fill them in. The page itself is rendered because that
// information comes from several files. The answers already in the sheet stay.
//   node scripts/export-missing-product-facts.mjs [another-file.csv]
const root = fileURLToPath(new URL('../', import.meta.url))
const target = path.resolve(process.argv[2] || path.join(root, 'docs', 'product-facts.csv'))
const h = React.createElement
const server = await createServer({
  root, configFile: false, appType: 'custom', logLevel: 'error',
  oxc: { jsx: { runtime: 'automatic' } },
  optimizeDeps: { noDiscovery: true, entries: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
})
const missing = { medidas: 0, materiais: 0, descricao: 0 }
const rows = []
try {
  const { publicSearchProducts } = await server.ssrLoadModule('/src/data/productCatalog.js')
  const { pageProduct } = await server.ssrLoadModule('/src/data/productPages.js')
  const { default: ProductDetail } = await server.ssrLoadModule('/src/pages/status-concept-product-detail.jsx')
  const { AuthProvider } = await server.ssrLoadModule('/src/context/AuthContext.jsx')
  const { FavoritesProvider } = await server.ssrLoadModule('/src/FavoritesContext.jsx')
  const { ToastProvider } = await server.ssrLoadModule('/src/context/ToastContext.jsx')
  const render = id => renderToString(h(MemoryRouter, { initialEntries: [`/en/product/${productSlug(id)}/`] },
    h(AuthProvider, null, h(FavoritesProvider, null, h(ToastProvider, null,
      h(Routes, null, h(Route, { path: '/en/product/:id', element: h(ProductDetail) })))))))

  for (const product of publicSearchProducts) {
    const html = render(product.id)
    const lacks = [
      html.includes('Ask for dimensions') && 'medidas',
      !/class="rd-tab-btn[^>]*>Materials</.test(html) && 'materiais',
      !/catalogue-description|class="rd-lede fs"/.test(html) && 'descricao',
    ].filter(Boolean)
    for (const name of lacks) missing[name]++
    if (lacks.length) rows.push({ id: product.id, nome: product.ptName || product.name, categoria: product.category,
      pagina: `${origin}/pt/product/${encodeURIComponent(productSlug(product.id))}/`, falta: lacks.join(', ') })
    // A size that is measured on its own has a line of its own.
    for (const { key, measuredAs, captions } of (pageProduct(product.id).finishes || []).filter(finish => finish.measuredAs && !finish.dims.length)) {
      missing.medidas++
      rows.push({ id: measuredAs, nome: `${captions[1]} ${product.collectionName || ''}`.trim(), categoria: product.category,
        pagina: `${origin}/pt/product/${encodeURIComponent(productSlug(product.id))}/?finish=${key}`, falta: 'medidas' })
    }
  }
  console.log(`${publicSearchProducts.length} products. Missing: ${missing.medidas} measurements, ${missing.materiais} materials, ${missing.descricao} descriptions.`)
} finally {
  await server.close()
}
const answers = existsSync(target) ? readSheet(await readFile(target, 'utf8')) : []
const sheet = byImportance(keepAnswers(rows, answers))
await writeFile(target, writeSheet(sheet))
console.log(`Wrote ${sheet.length} rows to ${path.relative(root, target)}`)
