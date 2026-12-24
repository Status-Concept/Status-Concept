import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import RouteMetadata from './RouteMetadata'
import { CATEGORY_TITLES } from '../utils/siteMetadata'
import { PRODUCT_CATEGORIES } from '../data/productTaxonomy'
import { SITE_FEATURES } from '../config/sitePhase'

vi.mock('../config/sitePhase', async original => ({ SITE_FEATURES: { ...(await original()).SITE_FEATURES } }))
beforeEach(() => { SITE_FEATURES.developmentGate = true })

afterEach(cleanup)

const titleAt = path => {
  render(<MemoryRouter initialEntries={[path]}><RouteMetadata /></MemoryRouter>)
  const title = document.title
  cleanup()
  return title
}

it('names each category listing page instead of sharing one title', () => {
  expect(titleAt('/en/products')).toBe('Products | STATVS')
  expect(titleAt('/en/products/lounge')).toBe('Outdoor lounge furniture | STATVS')
  expect(titleAt('/pt/products/outdoor-kitchens/')).toBe('Cozinhas de exterior | STATVS')
  expect(titleAt('/pt/products/sun-loungers')).toBe('Espreguiçadeiras e camas de exterior | STATVS')
  expect(titleAt('/en/products?cat=constructor')).toBe('Products | STATVS')
  expect(titleAt('/en/products/constructor')).toBe('Page not found | STATVS')
  expect(titleAt('/en/products/lounge?browse=collections')).toBe('Collections | STATVS')
  expect(titleAt('/pt/products/lounge?browse=collections')).toBe('Coleções | STATVS')
  expect(titleAt('/en/products?cat=lounge&q=sofa')).toBe('Search: sofa | STATVS')
})

it('names each collection page after its collection', () => {
  expect(titleAt('/pt/products/dining?collection=florida')).toBe('Florida · Refeições | STATVS')
  expect(titleAt('/en/products/lounge?collection=berlin-modular')).toBe('Berlin · Lounge | STATVS')
  expect(titleAt('/en/products/lounge?collection=<b>')).toBe('Outdoor lounge furniture | STATVS')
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
  // Until the catalogue arrives, the page keeps what it came with.
  expect(meta.content).toBe('')
  await waitFor(() => expect(meta.content).toContain('Black reclaimed teak table with a ceramic top, made to hold a Kamado Egg.'), { timeout: 18000 })
  act(() => go('/en/contact'))
  expect(meta.content).toContain('Visit or call the STATVS showrooms')
  meta.remove()
})

it('says when a product does not exist instead of making a name from the address', async () => {
  render(<MemoryRouter initialEntries={['/pt/product/abc']}><RouteMetadata /></MemoryRouter>)
  await waitFor(() => expect(document.title).toBe('Produto não encontrado | STATVS'), { timeout: 18000 })
  expect(document.querySelector('meta[name=robots]').content).toBe('noindex,follow')
})

it('never shows the address of a product as its name while the page opens', async () => {
  const seen = []
  const real = Object.getOwnPropertyDescriptor(Document.prototype, 'title')
  document.title = 'Mesa de jantar Lisbon | STATVS'
  Object.defineProperty(document, 'title', { configurable: true, get() { return real.get.call(document) }, set(value) { seen.push(value); real.set.call(document, value) } })
  let go
  const Navigator = () => { go = useNavigate(); return null }
  render(<MemoryRouter initialEntries={['/pt/product/lisbon-dining-table']}><RouteMetadata /><Navigator /></MemoryRouter>)
  await waitFor(() => expect(seen).toHaveLength(1), { timeout: 18000 })
  act(() => go('/pt/product/havana-deka'))
  await waitFor(() => expect(seen).toHaveLength(2), { timeout: 18000 })
  act(() => go('/en/product/athens'))
  await waitFor(() => expect(seen).toHaveLength(3), { timeout: 18000 })
  delete document.title
  expect(seen[0]).toBe('Mesa de jantar Lisbon | STATVS')
  expect(seen[2]).toBe('Athens Sun Lounger | STATVS')
  for (const title of seen) expect(title).not.toMatch(/Local Product|Lisbon Dining Table|Havana Deka/)
})

it('tells search engines how the page on screen is reached', async () => {
  let go
  const Navigator = () => { go = useNavigate(); return null }
  render(<MemoryRouter initialEntries={['/pt/products/lounge']}><RouteMetadata /><Navigator /></MemoryRouter>)
  const steps = () => JSON.parse(document.getElementById('breadcrumbs-json')?.textContent || '{"itemListElement":[]}').itemListElement.map(({ name }) => name)
  expect(steps()).toEqual(['Produtos', 'Lounge'])
  act(() => go('/en/product/athens'))
  await waitFor(() => expect(steps()).toEqual(['Products', 'Sun loungers & daybeds', 'Athens Sun Lounger']), { timeout: 18000 })
  act(() => go('/en/contact'))
  expect(steps()).toEqual([])
})

it('shares the address and the picture of the page on screen', async () => {
  let go
  const Navigator = () => { go = useNavigate(); return null }
  render(<MemoryRouter initialEntries={['/pt/product/berlin-armchair']}><RouteMetadata /><Navigator /></MemoryRouter>)
  const share = name => document.querySelector(`meta[property="og:${name}"]`)?.content
  await waitFor(() => expect(share('image')).toBe('https://statusconcept.site/social/berlin-armchair.jpg'), { timeout: 18000 })
  expect(share('url')).toBe('https://statusconcept.site/pt/product/berlin-armchair/')
  act(() => go('/en/contact'))
  expect([share('url'), share('image')]).toEqual(['https://statusconcept.site/en/contact/', 'https://statusconcept.site/social/default.jpg'])
  expect(document.querySelectorAll('meta[property="og:image"]')).toHaveLength(1)
  expect(document.querySelector('link[hreflang="x-default"]').href).toBe('https://statusconcept.site/en/contact/')
})

it('asks search engines to list the pages only once the site is open', () => {
  const robots = () => document.querySelector('meta[name=robots]').content
  titleAt('/en/contact')
  expect(robots()).toBe('noindex,follow')
  SITE_FEATURES.developmentGate = false
  titleAt('/en/contact')
  expect(robots()).toBe('index,follow')
  titleAt('/en/favorites')
  expect(robots()).toBe('noindex,follow')
})

it('gives a collection its own title and description', () => {
  const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'description' }))
  expect(titleAt('/pt/products/lounge?collection=sicily')).toBe('Sicily · Lounge | STATVS')
  expect(meta.content).toContain('Coleção Sicily')
  titleAt('/en/products/lounge')
  expect(meta.content).toContain('Outdoor sofas, modular sets')
  meta.remove()
})
