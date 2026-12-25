import { expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { framePreviews } from '../colour-preview/targets'
import { baseFrames } from '../colour-preview/variants'
import { selectionFromProduct } from '../utils/bespoke'
import { searchProducts } from '../utils/productSearch'
import { finishLibrary } from './fabrics'
import { movedProduct } from './productPages'
import { publicSearchProducts } from './productCatalog'
import { canonicalSavedId } from './savedViews'
import { aluminium } from './tableFinishes'

// The only aluminium colours the owner sells (25-12-2026).
const allowed = ['Permateak', 'Charcoal', 'White', 'Matte Black', 'Beige']
// Lisbon armchairs photographed in "Old Grey": the owner still has to say whether they stay.
const toDecide = { 'lisbon-dining-armchair': ['Old Grey'] }

it('offers aluminium in the five agreed colours only', () => {
  expect(aluminium.map(finish => finish.name).sort()).toEqual([...allowed].sort())
  for (const name of [...baseFrames, ...finishLibrary.base.map(finish => finish.name), ...Object.values(framePreviews)]) expect(allowed).toContain(name)
  for (const product of publicSearchProducts) {
    const names = [product.photographedFrame, ...Object.keys(product.photosByFrame || {}), ...(product.finishes || []).map(finish => finish.frame)]
    const other = [...new Set(names.filter(name => name && !allowed.includes(name)))]
    expect(other, product.id).toEqual(toDecide[product.id] || [])
  }
})

it('has no brown aluminium left, and keeps the brown rope', () => {
  expect(finishLibrary.base.map(finish => finish.name)).not.toContain('Brown')
  expect(finishLibrary.rope.map(finish => finish.name)).toContain('Brown')
  expect(readFileSync('src/styles/finishes.css', 'utf8')).not.toContain('data-tone="Brown"')
  for (const file of ['catalogue-white/duna', 'terrace/duna-v2', 'studio/study-duna-sooty-v5']) expect(existsSync(`public/product-images/${file}.webp`), file).toBe(false)
  expect(searchProducts(publicSearchProducts, 'duna beige').map(product => product.id)).toContain('duna')
})

it('opens links to the brown Duna set in beige', () => {
  expect(movedProduct('duna', '?frame=Brown')).toBe('/product/duna?frame=Beige')
  expect(movedProduct('duna', '?fabric=3758&frame=Brown&view=0')).toBe('/product/duna?fabric=3758&frame=Beige&view=0')
  for (const search of ['', '?frame=Beige', '?fabric=3758']) expect(movedProduct('duna', search)).toBeNull()
  expect(selectionFromProduct(new URLSearchParams('piece=duna&frame=Brown'), {}).base).toBe('Beige')
  expect(canonicalSavedId('/product/duna?frame=Brown')).toBe('/product/duna?frame=Beige')
  expect(canonicalSavedId('/product/duna?fabric=3758&frame=Brown')).toBe('/product/duna?fabric=3758&frame=Beige')
})
