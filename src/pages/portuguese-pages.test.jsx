import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'
import { withDisplayOverride } from '../data/displayOverrides'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { selectionLine, terraceMessage } from '../utils/terrace'
import { productSlug } from '../utils/productSlugs'

// The translation layer only reads the page inside #root.
const open = path => {
  const container = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }))
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container })
}
const slow = { timeout: 15000 }

afterEach(() => { cleanup(); document.getElementById('root')?.remove(); localStorage.clear() })

const described = ['antalya-daybed', 'antigua-xl-lounge', 'athens', 'bali', 'bali-double-sun-lounger', 'bali-lounge-2',
  'bella-reclining-dining-set', 'berlin-modular-sofa', 'bora-bora-slim', 'corsica', 'crete-lounger', 'crete-sun-lounger',
  'dunbar-lounge', 'gibraltar', 'laguna-dining-set', 'lisbon-dining-table-lisbon-armchair', 'orland-dining-set',
  'oxford-modular-sofa', 'santorini-lounge', 'seville', 'sicily-modular-set', 'zanzibar-dinning']

it('names in Portuguese the products that only had an English name', () => {
  for (const id of described) {
    const { name, ptName } = routableProducts.find(product => product.id === id)
    expect(ptName, id).toBeTruthy()
    expect(ptName, id).not.toBe(name)
    expect(withDisplayOverride({ id, name }).ptName, id).toBe(ptName)
  }
})

it('gives no two public products the same Portuguese name', () => {
  const names = publicSearchProducts.map(product => product.ptName).filter(Boolean)
  expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([])
})

it('shows a sofa page in Portuguese, related pieces included', async () => {
  open('/pt/product/berlin-armchair')
  await screen.findByText('Também pode gostar', {}, slow)
  expect(document.body.textContent).not.toContain('You may also like')
  const cards = Array.from(document.querySelectorAll('.related-link'))
  expect(cards.length).toBeGreaterThan(0)
  for (const card of cards) {
    const product = routableProducts.find(({ id }) => card.getAttribute('href').split('?')[0].endsWith(`/product/${productSlug(id)}/`))
    expect(card.querySelector('h3').textContent).toBe(product.ptName || product.name)
  }
}, 30000)

it('labels the specifications in Portuguese', async () => {
  open('/pt/product/snooze-emu')
  await screen.findByText('Fornecedor', {}, slow)
  const rows = document.querySelector('.rd-spec-list').textContent
  for (const text of ['Categoria', 'Disponibilidade', 'Através da equipa do showroom']) expect(rows).toContain(text)
  for (const text of ['Category', 'Supplier', 'Availability', 'Through the showroom team', 'Sun Loungers']) expect(rows).not.toContain(text)
}, 30000)

it('shows a kitchen page in Portuguese, with its photograph described', async () => {
  open('/pt/product/teak-carbon-line-kamado-table')
  const title = await screen.findByRole('heading', { name: /^A cozinha .* completa$/ }, slow)
  expect(title.closest('section').querySelector('img').alt).toMatch(/^Cozinha modular de exterior/)
  expect(document.body.textContent).not.toContain('The complete')
}, 30000)

it('counts products in Portuguese', async () => {
  open('/pt/products?q=berlin')
  const choice = await waitFor(() => { const node = document.querySelector('.search-collection-choice'); expect(node).toBeTruthy(); return node }, slow)
  expect(choice.textContent).toMatch(/\d+ produtos? · Abrir coleção/)
  expect(choice.textContent).not.toContain('products')
}, 30000)

it('writes the frame in the language of the message', () => {
  const item = { id: 'x', name: 'Mesa', frame: 'Matte Black' }
  expect(selectionLine(item, true)).toContain('Preto mate')
  expect(selectionLine(item, false)).toContain('Matte Black')
  expect(selectionLine({ ...item, frame: 'Bronze' }, true)).toContain('Bronze')
})

it('names saved pieces in the language of the page, and kitchens also in English', () => {
  const saved = [
    { id: 'athens', name: 'Athens Sun Lounger' },
    { id: 'teak-carbon-line-side-burner-cabinet-with-ceramic-top', name: 'Teak Carbon Line Side Burner Cabinet with Ceramic Top' },
    { id: '/product/sicily-modular-set?part=corner', productId: 'sicily-modular-set', route: '/product/sicily-modular-set?part=corner', name: 'Sicily Corner Module' },
    { id: 'no-longer-sold', name: 'Old piece' },
  ]
  const pt = terraceMessage(saved, true), en = terraceMessage(saved, false)
  expect(pt).toContain('Espreguiçadeira Athens')
  expect(pt).toContain('Teak Carbon Line: armário com queimador lateral e tampo em cerâmica · Teak Carbon Line Side Burner Cabinet with Ceramic Top')
  expect(pt).toContain('Módulo de canto Sicily')
  expect(en).toContain('Sicily Corner Module')
  // A piece the showroom no longer has is not asked for.
  for (const text of [pt, en]) expect(text).not.toContain('Old piece')
  expect(en).toContain('1 × Athens Sun Lounger')
  expect(terraceMessage([{ ...saved[1], name: 'Armário', reference: saved[1].name }], false).split(saved[1].name)).toHaveLength(2)
})
