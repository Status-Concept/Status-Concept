import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import { publicSearchProducts } from '../../data/productCatalog'
import { kitchenRanges } from '../../data/kitchenRanges'
import { titleOf } from '../../utils/productList'
import { featuredModules, moduleTitle } from './KitchenRanges'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const kitchens = publicSearchProducts.filter(product => product.category === 'kitchen')
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

it.each(kitchenRanges)('opens the $label modules with a working kitchen and keeps every other piece', ({ key }) => {
  const products = kitchens.filter(product => product.collection === key)
  const ordered = featuredModules(products, key)
  expect(ordered.slice(0, 4).map(product => product.id)).toEqual([
    expect.stringMatching(/barbecue|bbq/), expect.stringContaining('fridge'),
    expect.stringContaining('sink'), expect.stringContaining('door'),
  ])
  expect(ordered.map(product => product.id).sort()).toEqual(products.map(product => product.id).sort())
  for (const pt of [false, true]) {
    const captions = ordered.map(product => moduleTitle(titleOf(product, pt), pt))
    expect(new Set(captions).size).toBe(ordered.length)
    expect(captions.every(Boolean)).toBe(true)
    // Whole names: nothing cut in the middle, and the material by its name.
    for (const caption of captions) expect(caption).not.toMatch(/[,\s]$|inox\b|BBQ|(?<!Stainless )Steel/)
  }
})

it('prepares just the opening rows of all three ranges without taking priority from the kitchen photo', async () => {
  open('/en/products/outdoor-kitchens/')
  const scene = await screen.findByAltText('Outdoor kitchen in Teak')
  expect(scene.getAttribute('fetchpriority')).toBe('high')
  const cards = screen.getAllByRole('article')
  const prepared = cards.filter(card => card.querySelector('.rd-product-media > img').getAttribute('loading') === 'eager')
  expect(prepared).toHaveLength(12)
  const names = prepared.map(card => card.querySelector('.rd-card-link').getAttribute('aria-label'))
  for (const { key } of kitchenRanges) {
    const opening = featuredModules(kitchens, key).slice(0, 4)
    for (const product of opening) expect(names.some(name => name.endsWith(titleOf(product, false))), product.id).toBe(true)
  }
  for (const card of cards) {
    const image = card.querySelector('.rd-product-media > img')
    expect(image.getAttribute('fetchpriority')).not.toBe('high')
    expect(image.getAttribute('sizes')).toContain('21.3vw')
  }
})

it('scrolls only on choosing a range, then lets the visitor return to all three options', async () => {
  open('/en/products/outdoor-kitchens/?collection=teak')
  const ranges = await screen.findByRole('navigation', { name: 'Kitchen ranges' })
  const heading = screen.getByRole('heading', { name: 'Explore modules' })
  expect(document.activeElement).not.toBe(heading)
  const scroll = vi.spyOn(heading, 'scrollIntoView')
  const back = vi.spyOn(ranges, 'scrollIntoView')
  for (const { key, label } of kitchenRanges) {
    const choice = within(ranges).getByText(label).closest('a')
    fireEvent.click(choice)
    expect(choice.getAttribute('aria-current')).toBe('page')
    expect(document.activeElement).toBe(heading)
    expect(scroll).toHaveBeenLastCalledWith({ block: 'start', behavior: 'smooth' })
    expect(screen.getByAltText('Outdoor kitchen in ' + label).getAttribute('aria-hidden')).toBe('false')
    const visible = screen.getAllByRole('article').map(article => article.querySelector('.rd-card-link').getAttribute('aria-label').replace(/^[^:]+: /, ''))
    expect(visible.sort()).toEqual(kitchens.filter(product => product.collection === key).map(product => titleOf(product, false)).sort())
    fireEvent.click(screen.getByRole('button', { name: 'Change range, ' + label }))
    expect(document.activeElement).toBe(choice)
    expect(back).toHaveBeenLastCalledWith({ block: 'start', behavior: 'smooth' })
  }
  expect(scroll).toHaveBeenCalledTimes(3)
})

it('moves instantly to the Portuguese modules with reduced motion and retains explicit filters', async () => {
  vi.stubGlobal('matchMedia', query => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
  open('/pt/products/outdoor-kitchens/?subcat=sink')
  const ranges = await screen.findByRole('navigation', { name: 'Gamas de cozinhas' })
  const heading = screen.getByRole('heading', { name: 'Explorar módulos' })
  const scroll = vi.spyOn(heading, 'scrollIntoView')
  fireEvent.click(within(ranges).getByText('Teak'))
  expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('article').textContent).toContain('Lava-loiça')
})

it('says on each card what the reader hears, and brings the hidden kitchens once someone reaches for the ranges', async () => {
  open('/pt/products/outdoor-kitchens/')
  await screen.findAllByRole('article')
  for (const link of document.querySelectorAll('.rd-card-link')) {
    expect(link.getAttribute('aria-label').toLowerCase()).toContain(link.textContent.toLowerCase())
  }
  const photographs = () => document.querySelectorAll('.kitchen-scene img').length
  expect(photographs()).toBe(1)
  fireEvent.touchStart(document.querySelector('.kitchen-ranges a'))
  expect(photographs()).toBe(3)
})
