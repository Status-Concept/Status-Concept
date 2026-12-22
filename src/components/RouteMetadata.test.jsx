import { afterEach, expect, it } from 'vitest'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import RouteMetadata from './RouteMetadata'
import { CATEGORY_TITLES } from '../utils/siteMetadata'
import { PRODUCT_CATEGORIES } from '../data/productTaxonomy'

afterEach(cleanup)

const titleAt = path => {
  render(<MemoryRouter initialEntries={[path]}><RouteMetadata /></MemoryRouter>)
  const title = document.title
  cleanup()
  return title
}

it('names each category listing page instead of sharing one title', () => {
  expect(titleAt('/en/products')).toBe('Products | STATVS')
  expect(titleAt('/en/products/lounge')).toBe('Outdoor Lounge Furniture | STATVS')
  expect(titleAt('/pt/products/outdoor-kitchens/')).toBe('Cozinhas exteriores | STATVS')
  expect(titleAt('/pt/products/sun-loungers')).toBe('Espreguiçadeiras e daybeds | STATVS')
  expect(titleAt('/en/products?cat=constructor')).toBe('Products | STATVS')
  expect(titleAt('/en/products/constructor')).toBe('Page Not Found | STATVS')
  expect(titleAt('/en/products/lounge?browse=collections')).toBe('Collections | STATVS')
  expect(titleAt('/pt/products/lounge?browse=collections')).toBe('Conjuntos | STATVS')
  expect(titleAt('/en/products?cat=lounge&q=sofa')).toBe('Search: sofa | STATVS')
})

it('names each collection page after its collection', () => {
  expect(titleAt('/pt/products/dining?collection=florida')).toBe('Florida · Refeições | STATVS')
  expect(titleAt('/en/products/lounge?collection=berlin-modular')).toBe('Berlin · Lounge | STATVS')
  expect(titleAt('/en/products/lounge?collection=<b>')).toBe('Outdoor Lounge Furniture | STATVS')
})

it('uses the catalogue heading of every titled category', () => {
  for (const [key, [en]] of Object.entries(CATEGORY_TITLES)) {
    expect(PRODUCT_CATEGORIES.find(category => category.key === key)?.title, key).toBe(en)
  }
})

it('describes a product with its own text and restores the general one when leaving', async () => {
  const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'description' }))
  let go
  const Navigator = () => { go = useNavigate(); return null }
  render(<MemoryRouter initialEntries={['/en/product/teak-carbon-line-kamado-table']}><RouteMetadata /><Navigator /></MemoryRouter>)
  expect(meta.content).toContain('Explore the details')
  await waitFor(() => expect(meta.content).toContain('Egg sold separately.'), { timeout: 10000 })
  act(() => go('/en/contact'))
  expect(meta.content).toContain('Outdoor furniture, shade and outdoor kitchens')
  meta.remove()
})
