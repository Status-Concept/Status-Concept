import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import { publicSearchProducts } from '../data/productCatalog'
import { inspirationSets } from '../data/inspirationSets'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'
import Homepage from './status-concept-homepage'

vi.mock('../components/Layout', () => ({ default: ({ children }) => children }))

beforeEach(() => vi.useFakeTimers())
afterEach(() => { cleanup(); vi.useRealTimers() })

const mount = () => render(<MemoryRouter><Homepage /></MemoryRouter>)
const active = (index) => screen.getByRole('button', { name: `View photo ${index}` }).getAttribute('aria-pressed')

describe('homepage carousel', () => {
  it('advances automatically and lets visitors pause and resume', () => {
    mount()
    expect(active(1)).toBe('true')
    act(() => vi.advanceTimersByTime(6500))
    expect(active(2)).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Pause slideshow' }))
    act(() => vi.advanceTimersByTime(13000))
    expect(active(2)).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Resume slideshow' }))
    act(() => vi.advanceTimersByTime(6500))
    expect(active(3)).toBe('true')
  })

  it('also advances for visitors who ask for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    try {
      mount()
      expect(screen.getByRole('button', { name: 'Pause slideshow' })).toBeTruthy()
      act(() => vi.advanceTimersByTime(6500))
      expect(active(2)).toBe('true')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('asks for the neighbouring photographs only after the first one', () => {
    const { container } = mount()
    const slides = () => container.querySelectorAll('.home-hero-slide')
    expect(slides()).toHaveLength(1)
    expect(slides()[0].srcset).toContain('480w')
    fireEvent.load(slides()[0])
    expect(slides()).toHaveLength(3)
  })

  it('does not wait for the first photograph when the visitor changes slide', () => {
    const { container } = mount()
    fireEvent.click(screen.getByRole('button', { name: 'View photo 3' }))
    expect(container.querySelectorAll('.home-hero-slide')).toHaveLength(3)
    expect(container.querySelector('.home-hero-slide.is-active').alt).toBe('Round Laguna table with Reno rope armchairs on a terrace by the sea')
  })

  it('shows only current products, with every photograph size on file', () => {
    const { container } = mount()
    for (let slide = 1; slide <= 5; slide++) {
      fireEvent.click(screen.getByRole('button', { name: `View photo ${slide}` }))
      const sources = container.querySelector('.home-hero-slide.is-active').srcset.split(', ').map((entry) => entry.split(' ')[0])
      expect(sources).toHaveLength(6)
      for (const source of sources) expect(existsSync(`public${source}`), source).toBe(true)
      if (slide === 1) continue
      const address = container.querySelector('.scene-title').getAttribute('href')
      // A table shown with its chairs leads to its place on Inspiration.
      const place = address.split('/images/#')[1]
      if (place) { expect(inspirationSets.map(set => productSlug(set.id))).toContain(place); continue }
      const id = productIdFromSlug(address.split('/product/')[1].replace('/', ''))
      expect(publicSearchProducts.some((product) => product.id === id), id).toBe(true)
    }
  })

  it('supports direct slide selection without arrows', () => {
    mount()
    expect(screen.queryByRole('button', { name: /previous slide|next slide/i })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'View photo 4' }))
    act(() => vi.advanceTimersByTime(6500))
    expect(active(4)).toBe('true')
  })

  it('ignores vertical scrolling and pauses when swiping horizontally', () => {
    const { container } = mount()
    const hero = container.querySelector('.home-hero')
    const swipe = (clientX, clientY) => {
      fireEvent.touchStart(hero, { touches: [{ clientX: 125, clientY: 200 }] })
      fireEvent.touchEnd(hero, { changedTouches: [{ clientX, clientY }] })
    }
    swipe(190, 65)
    expect(active(1)).toBe('true')
    swipe(220, 198)
    act(() => vi.advanceTimersByTime(6500))
    expect(active(5)).toBe('true')
    swipe(40, 200)
    expect(active(1)).toBe('true')
  })

  it('takes the visitor from the hero to the category links', () => {
    mount()
    const cue = screen.getByRole('link', { name: 'Scroll to see more' })
    const categories = screen.getByRole('region', { name: 'Explore the catalogue' })
    categories.scrollIntoView = vi.fn()
    expect(cue.getAttribute('href')).toBe(`#${categories.id}`)
    fireEvent.click(cue)
    expect(document.activeElement).toBe(categories)
    expect(categories.scrollIntoView).toHaveBeenCalledOnce()
  })
})

it('shows the Oxford film alone, without fabrics to choose', () => {
  const { container } = mount()
  const section = screen.getByRole('heading', { name: 'Oxford Video Showcase' }).closest('section')
  expect(section.querySelector('video')).toBeTruthy()
  expect([...section.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(['/en/product/oxford-modular-sofa/'])
  expect(container.querySelector('a[href*="fabric"]')).toBeNull()
})

it('serves every category and showroom tile in sizes that fit the tile', () => {
  mount()
  const tiles = document.querySelectorAll('.home-category-image img')
  expect(tiles).toHaveLength(8)
  for (const tile of tiles) expect(tile.getAttribute('srcset')).toMatch(/ 800w/)
})
