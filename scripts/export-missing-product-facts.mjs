import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'
import { origin } from '../src/utils/siteMetadata.js'

// Lists the products whose page shows no measurements, materials or description,
// so the owner can fill them in. The page itself is rendered because that
// information comes from several files.
//   node scripts/export-missing-product-facts.mjs
const root = fileURLToPath(new URL('../', import.meta.url))
const target = path.join(root, 'docs', 'product-facts.csv')
const columns = ['id', 'nome', 'categoria', 'pagina', 'falta', 'peca', 'largura_cm', 'profundidade_cm', 'altura_cm',
  'altura_assento_cm', 'materiais', 'descricao_pt', 'descricao_en', 'fonte']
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
  const { default: ProductDetail } = await server.ssrLoadModule('/src/pages/status-concept-product-detail.jsx')
  const { AuthProvider } = await server.ssrLoadModule('/src/context/AuthContext.jsx')
  const { FavoritesProvider } = await server.ssrLoadModule('/src/FavoritesContext.jsx')
  const { ToastProvider } = await server.ssrLoadModule('/src/context/ToastContext.jsx')
  const render = id => renderToString(h(MemoryRouter, { initialEntries: ['/en/product/' + id] },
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
    if (lacks.length) rows.push([product.id, product.ptName || product.name, product.category,
      `${origin}/pt/product/${encodeURIComponent(product.id)}/`, lacks.join(', '), ...Array(9).fill('')])
  }
  console.log(`${publicSearchProducts.length} products. Missing: ${missing.medidas} measurements, ${missing.materiais} materials, ${missing.descricao} descriptions.`)
} finally {
  await server.close()
}
const cell = value => /[;"\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value
// The mark at the start lets Excel show the accents.
await writeFile(target, '\ufeff' + [columns, ...rows].map(row => row.map(cell).join(';')).join('\r\n') + '\r\n')
console.log(`Wrote ${rows.length} rows to ${path.relative(root, target)}`)
