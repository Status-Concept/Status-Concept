import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import { publicSearchProducts } from '../data/productCatalog'
import { inspirationSets } from '../data/inspirationSets'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'
import { heroImages } from '../data/homeHero'
import Homepage from './status-concept-homepage'

vi.mock('../components/Layout', () => ({ default: ({ children }) => children }))

beforeEach(() => vi.useFakeTimers())
afterEach(() => { cleanup(); vi.useRealTimers() })

const mount = () => render(<MemoryRouter><Homepage /></MemoryRouter>)
const activePhoto = () => document.querySelector('.home-hero-slide.is-active').getAttribute('src')
const step = (key = 'ArrowRight') => fireEvent.keyDown(document.querySelector('.home-hero-play'), { key })

describe('homepage carousel', () => {
  it('advances every five seconds and lets visitors pause and resume', () => {
    mount()
    act(() => vi.advanceTimersByTime(4999))
    expect(activePhoto()).toBe(heroImages[0].src)
    act(() => vi.advanceTimersByTime(1))
    expect(activePhoto()).toBe(heroImages[1].src)
    fireEvent.click(screen.getByRole('button', { name: 'Pause slideshow' }))
    act(() => vi.advanceTimersByTime(10000))
    expect(activePhoto()).toBe(heroImages[1].src)
    fireEvent.click(screen.getByRole('button', { name: 'Resume slideshow' }))
    act(() => vi.advanceTimersByTime(5000))
    expect(activePhoto()).toBe(heroImages[2].src)
  })

  it('waits for the button when the visitor asks for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    try {
      mount()
      fireEvent.load(document.querySelector('.home-hero-slide.is-active'))
      expect(document.querySelectorAll('.home-hero-slide')).toHaveLength(1)
      act(() => vi.advanceTimersByTime(5000))
      expect(activePhoto()).toBe(heroImages[0].src)
      fireEvent.click(screen.getByRole('button', { name: 'Resume slideshow' }))
      act(() => vi.advanceTimersByTime(5000))
      expect(activePhoto()).toBe(heroImages[1].src)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('asks for the neighbouring photographs only after the first one', () => {
    const { container } = mount()
    const slides = () => container.querySelectorAll('.home-hero-slide')
    expect(slides()).toHaveLength(1)
    expect(activePhoto()).toContain('hero-antalya-lead-chine')
    expect(slides()[0].getAttribute('fetchpriority')).toBe('high')
    expect(slides()[0].srcset).toContain('800w')
    expect(slides()[0].srcset).toContain('3200w')
    fireEvent.load(slides()[0])
    expect(slides()).toHaveLength(3)
  })

  it('does not wait for the first photograph when the visitor changes slide', () => {
    const { container } = mount()
    step()
    step()
    step()
    expect(container.querySelectorAll('.home-hero-slide')).toHaveLength(3)
    expect(container.querySelector('.home-hero-slide.is-active').alt).toBe('Round Laguna table with Reno rope armchairs on a terrace by the sea')
  })

  it('shows only current products, with every photograph size on file', () => {
    const { container } = mount()
    for (let slide = 1; slide <= 5; slide++) {
      if (slide > 1) step()
      const sources = container.querySelector('.home-hero-slide.is-active').srcset.split(', ').map((entry) => entry.split(' ')[0])
      expect(sources).toHaveLength(6)
      for (const source of sources) expect(existsSync(`public${source}`), source).toBe(true)
      for (const link of container.querySelectorAll('.scene-title')) {
        const address = link.getAttribute('href')
        // A table shown with its chairs leads to its place on Inspiration.
        const place = address.split('/images/#')[1]
        if (place) { expect(inspirationSets.map(set => productSlug(set.id))).toContain(place); continue }
        const id = productIdFromSlug(address.split('/product/')[1].replace('/', ''))
        expect(publicSearchProducts.some((product) => product.id === id), id).toBe(true)
      }
    }
  })

  it.each([
    ['/en/', 'Previous photo', 'Next photo'],
    ['/pt/', 'Fotografia anterior', 'Fotografia seguinte'],
  ])('wraps in both directions and pauses on manual navigation in %s', (path, previous, next) => {
    render(<MemoryRouter initialEntries={[path]}><Homepage /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: previous }))
    act(() => vi.advanceTimersByTime(5000))
    expect(activePhoto()).toBe(heroImages.at(-1).src)
    const forward = screen.getByRole('button', { name: next })
    fireEvent.click(forward)
    expect(activePhoto()).toBe(heroImages[0].src)
    fireEvent.keyDown(forward, { key: 'ArrowRight' })
    expect(activePhoto()).toBe(heroImages[1].src)
  })

  it('lets the keyboard move between photos and pauses automatic changes', () => {
    mount()
    step('ArrowLeft')
    act(() => vi.advanceTimersByTime(5000))
    expect(activePhoto()).toBe(heroImages[4].src)
    step()
    expect(activePhoto()).toBe(heroImages[0].src)
  })

  it('ignores vertical scrolling and pauses when swiping horizontally', () => {
    const { container } = mount()
    const hero = container.querySelector('.home-hero')
    const swipe = (clientX, clientY) => {
      fireEvent.touchStart(hero, { touches: [{ clientX: 125, clientY: 200 }] })
      fireEvent.touchEnd(hero, { changedTouches: [{ clientX, clientY }] })
    }
    swipe(190, 65)
    expect(activePhoto()).toBe(heroImages[0].src)
    swipe(220, 198)
    act(() => vi.advanceTimersByTime(5000))
    expect(activePhoto()).toBe(heroImages[4].src)
    swipe(40, 200)
    expect(activePhoto()).toBe(heroImages[0].src)
  })

  it('pairs short product links with the main catalogue button and three controls', () => {
    const { container } = mount()
    const gallery = screen.getByRole('group', { name: 'Furniture in this photo' })
    expect(gallery.textContent).toBe('View Antalya')
    step()
    expect([...gallery.children].map(node => node.textContent)).toEqual(['View Miami', 'View Lisbon'])
    expect(gallery.querySelectorAll('a[href]')).toHaveLength(2)
    expect(container.querySelector('.home-hero-copy a').textContent).toBe('Explore furniture')
    expect(container.querySelectorAll('.home-hero-arrows button')).toHaveLength(3)
    expect(container.querySelector('.home-hero a[href*="visit=1"]')).toBeNull()
    expect(container.querySelector('.home-scroll-cue, .scene-count, .home-hero-thumbnail')).toBeNull()
    step()
    expect(gallery.textContent).toBe('View Sicily')
  })
})

it('pairs each Portuguese product action with the photo and retains both showrooms', () => {
  render(<MemoryRouter initialEntries={['/pt/']}><Homepage /></MemoryRouter>)
  const gallery = screen.getByRole('group', { name: 'Mobiliário na fotografia' })
  for (const image of heroImages) {
    const links = [...gallery.querySelectorAll('a')]
    expect(links.map(link => link.textContent)).toEqual(image.pieces.map(([name]) => 'Ver ' + name))
    expect(links.every(link => link.getAttribute('href').startsWith('/pt/'))).toBe(true)
    step()
  }
  expect(screen.getByText('No Algarve desde 2013, com dois showrooms')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Oxford em destaque' })).toBeTruthy()
})

it('waits for the visible part of each category and never replays after focus or resize', () => {
  let measure, observer
  vi.stubGlobal('ResizeObserver', class extends ResizeObserver {
    constructor(callback) { super(callback); measure = callback }
  })
  vi.stubGlobal('IntersectionObserver', class extends IntersectionObserver {
    constructor(callback, options) {
      super(callback, options)
      if (options?.rootMargin) observer = Object.assign(this, { callback, options, items: [] })
    }
    observe(item) { if (item.matches('.home-category')) observer.items.push(item) }
  })
  const notice = document.createElement('div')
  notice.className = 'cookie-banner'
  Object.defineProperty(notice, 'offsetHeight', { get: () => notice.isConnected ? 140 : 0 })
  document.body.append(notice)
  try {
    const { container } = mount()
    const [left, right] = container.querySelectorAll('#home-categories .home-category')
    Object.defineProperty(left, 'offsetHeight', { value: 300 })
    measure()
    expect(observer.items).toHaveLength(6)
    expect(observer.options.rootMargin).toContain('-140px')
    expect(observer.options.threshold).toBe(0.6)
    const arrive = ratio => observer.callback([left, right].map(target => ({ target, intersectionRatio: ratio })), observer)
    arrive(0.37)
    expect(left.hasAttribute('data-entering')).toBe(true)
    right.focus()
    expect(right.hasAttribute('data-entering')).toBe(false)
    arrive(0.6)
    expect(left.hasAttribute('data-entering')).toBe(false)
    notice.remove()
    measure()
    expect(observer.options.rootMargin).not.toContain('-140px')
    expect(observer.items).toHaveLength(4)
  } finally {
    notice.remove()
    vi.unstubAllGlobals()
  }
})

it('groups the Oxford film, title and sofa link without a duration label', () => {
  const { container } = mount()
  const section = screen.getByRole('heading', { name: 'Oxford Showcase' }).closest('section')
  expect(section.querySelector('video')).toBeTruthy()
  expect(section.querySelector('figcaption h2').id).toBe('film-title')
  expect(section.textContent).not.toContain('10 s')
  expect(section.querySelector('figcaption a').textContent.trim()).toBe('View the Oxford modular sofa')
  expect([...section.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(['/en/product/oxford-modular-sofa/'])
  expect(container.querySelector('a[href*="fabric"]')).toBeNull()
})

it('serves every category and showroom tile in sizes that fit the tile', () => {
  mount()
  const tiles = document.querySelectorAll('.home-category-image img')
  expect(tiles).toHaveLength(8)
  for (const tile of tiles) expect(tile.getAttribute('srcset')).toMatch(/ 800w/)
  for (const [name, file, widths] of [
    ['Quinta do Lago', 'showroom-quinta-sunset', [480, 800, 1200, 1440]],
    ['Almancil', 'showroom-almancil-display', [480, 800, 1080]],
  ]) {
    const link = screen.getByRole('link', { name: new RegExp('^Directions to ' + name) })
    expect(link.textContent.trim()).toBe(name)
    const image = link.querySelector('img')
    expect(image.getAttribute('src')).toBe(`/photography/${file}-${widths.at(-1)}.webp`)
    for (const width of widths) {
      const path = `/photography/${file}-${width}.webp`
      expect(image.getAttribute('srcset')).toContain(`${path} ${width}w`)
      expect(existsSync('public' + path)).toBe(true)
    }
  }
})
