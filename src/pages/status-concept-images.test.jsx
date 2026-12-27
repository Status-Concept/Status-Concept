import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import App from '../App'
import ImageArchive from '../components/ImageArchive'
import { inspirationSets } from '../data/inspirationSets'
import { publicSearchProducts } from '../data/productCatalog'
import { productSlug } from '../utils/productSlugs'

// jsdom has no modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterAll(() => {
  delete HTMLDialogElement.prototype.showModal
  delete HTMLDialogElement.prototype.close
})
afterEach(cleanup)

it.each(['en', 'pt'])('names the selected pieces as the catalogue does in %s', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  const region = await screen.findByRole('region', { name: /Selected settings|Ambientes selecionados/ })
  const links = within(region).getAllByRole('link')
  expect(links).toHaveLength(5)
  for (const link of links) {
    const product = publicSearchProducts.find(({ id }) => link.getAttribute('href').endsWith(`/product/${productSlug(id)}/`))
    expect(within(link).getByRole('heading').textContent).toBe((lang === 'pt' && product.ptName) || product.name)
    // The labels contain only the piece names.
    expect(link.textContent).toBe(within(link).getByRole('heading').textContent)
    // The parasols are furniture of another maker and have a page of their own.
    expect(product.category).not.toBe('shade')
    expect(link.querySelector('img').srcset).toMatch(/ (400|480)w/)
  }
  const photographs = links.map(link => link.querySelector('img').getAttribute('src'))
  expect(new Set(photographs).size).toBe(links.length)
  // The owner took the Luanda on the black rug off the site (25-12-2026).
  expect(photographs.join()).not.toContain('/catalog/luanda-2/')
  // The Berlin photograph is already the Lounge picture of the home and product pages.
  expect(photographs.join()).not.toContain('/photography/berlin')
})

it.each(['en', 'pt'])('links each point and its picture to the same piece, with one tab stop per piece (%s)', async lang => {
  render(<MemoryRouter initialEntries={['/' + lang + '/images']}><App /></MemoryRouter>)
  const sicily = await screen.findByRole('region', { name: 'Sicily' })
  const tahiti = screen.getByRole('region', { name: 'Tahiti' })
  const links = [sicily, tahiti].flatMap(scene => within(scene).getAllByRole('link'))
  const routes = ['sicily-modular-set', 'sicily-modular-set?part=ottoman', 'tahiti-2', 'tahiti-coffee-table']
  expect(links).toHaveLength(routes.length)
  links.forEach((link, index) => {
    const [id, query] = routes[index].split('?')
    expect(link.getAttribute('href')).toBe('/' + lang + '/product/' + productSlug(id) + '/' + (query ? '?' + query : ''))
    expect(link.querySelector('.scene-point')).toBeTruthy()
    expect(link.querySelector('img').srcset).toContain('400w')
  })
  expect(sicily.querySelector('.scene-photo').getAttribute('fetchpriority')).toBe('high')
  expect(sicily.querySelector('.scene-photo').getAttribute('loading')).not.toBe('lazy')
})

it('keeps a silent preview with a poster and releases the full Oxford player on close', async () => {
  render(<MemoryRouter initialEntries={['/pt/images/']}><App /></MemoryRouter>)
  const trigger = await screen.findByRole('button', { name: 'Filme Oxford' })
  const preview = trigger.querySelector('video')
  expect([preview.preload, preview.autoplay, preview.loop, preview.playsInline, preview.controls]).toEqual(['none', false, true, true, false])
  expect(preview.poster).toContain('oxford-collection-hero-20261105-poster.webp')
  fireEvent.click(trigger)
  const dialog = screen.getByRole('dialog', { name: 'Filme Oxford' })
  expect(dialog.querySelector('video').controls).toBe(true)
  expect(dialog.querySelector('source').src).toContain('oxford-collection-hero-20261105.mp4')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Fechar filme' }))
  fireEvent(dialog, new Event('close'))
  expect(dialog.querySelector('video')).toBeNull()
  expect(trigger.querySelector('video')).toBe(preview)
})

it('plays only in view and respects an explicit pause across scroll and dialog changes', async () => {
  const observed = new Map()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { this.callback = callback }
    observe(target) { observed.set(target, this.callback) }
    unobserve(target) { observed.delete(target) }
    disconnect() { for (const [node, cb] of observed) if (cb === this.callback) observed.delete(node) }
  })
  try {
    render(<MemoryRouter initialEntries={['/pt/images/']}><App /></MemoryRouter>)
    const trigger = await screen.findByRole('button', { name: 'Filme Oxford' })
    const preview = trigger.querySelector('video')
    let paused = true
    Object.defineProperty(preview, 'paused', { get: () => paused })
    preview.play = vi.fn(async () => { paused = false; fireEvent.playing(preview) })
    preview.pause = vi.fn(() => { paused = true })
    const view = ratio => act(() => observed.get(preview)([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]))
    view(.05)
    expect(preview.play).not.toHaveBeenCalled()
    view(.6)
    expect(paused).toBe(false)
    view(0)
    expect(paused).toBe(true)
    view(1)
    expect(paused).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Pausar pré-visualização' }))
    expect(paused).toBe(true)
    expect(observed.has(preview)).toBe(false)
    fireEvent.click(trigger)
    fireEvent(screen.getByRole('dialog'), new Event('close'))
    expect(observed.has(preview)).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Retomar pré-visualização' }))
    view(1)
    expect(paused).toBe(false)
    fireEvent.click(trigger)
    expect(paused).toBe(true)
  } finally {
    cleanup()
    vi.unstubAllGlobals()
  }
})

it('lets the keyboard continue through the first new set and back to the control on collapse', async () => {
  render(<MemoryRouter initialEntries={['/en/images/']}><App /></MemoryRouter>)
  const more = await screen.findByRole('button', { name: /View all sets/ })
  expect(document.querySelectorAll('.dining-pieces img')).toHaveLength(0)
  fireEvent.click(more, { detail: 0 })
  const first = document.querySelector('#dining-list li:nth-child(4) button')
  expect(document.activeElement).toBe(first)
  fireEvent.click(first)
  const panel = document.getElementById(first.getAttribute('aria-controls'))
  expect(panel.hasAttribute('inert')).toBe(false)
  expect([...panel.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(inspirationSets[3].pieces.map(piece => piece.thumbnail))
  fireEvent.click(first)
  expect(panel.hasAttribute('inert')).toBe(true)
  fireEvent.click(more, { detail: 0 })
  expect(document.activeElement).toBe(more)
  expect(document.querySelectorAll('#dining-list li')).toHaveLength(3)
})

it.each(['en', 'pt'])('shows each dining set with links to its pieces, at the place its old address leads to (%s)', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  const region = await screen.findByRole('region', { name: lang === 'pt' ? 'Conjuntos de jantar' : 'Dining sets' })
  expect(region.id).toBe('dining')
  expect(within(region).getAllByRole('listitem').map(item => item.querySelector('span').textContent)).toEqual(['Laguna', 'Lisbon', 'Bella'])
  fireEvent.click(within(region).getByRole('button', { name: lang === 'pt' ? 'Ver todos os conjuntos' : 'View all sets' }))
  const cards = within(region).getAllByRole('listitem')
  expect(cards.map(card => card.id)).toEqual(inspirationSets.map(({ id }) => productSlug(id)))
  cards.forEach((card, index) => {
    const { name, ptName, scene, pieces, collection, ptCollection } = inspirationSets[index]
    expect(within(card).getByRole('heading').textContent).toContain(lang === 'pt' && ptCollection || collection)
    const trigger = within(card).getByRole('button')
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(card.querySelector('img').getAttribute('src')).toBe(scene)
    expect(card.textContent).not.toMatch(/\b(?:AI|IA)\b/i)
    expect(card.querySelector('img').srcset).toMatch(/ (400|480)w/)
    const links = within(card).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])
    // A set whose pieces are not all on the site can be asked for whole.
    if (pieces.length < 2) {
      const [text, address] = links.pop()
      // Heard on its own, each of these links says which set it is for.
      const ask = `${lang === 'pt' ? 'Pedir proposta' : 'Request a proposal'}: ${lang === 'pt' ? ptName : name}`
      expect(within(card).getByRole('link', { name: ask }).getAttribute('href')).toBe(address)
      expect(text).toBe(lang === 'pt' ? 'Pedir proposta' : 'Request a proposal')
      expect(address).toMatch(new RegExp(`^/${lang}/contact/?\\?`))
      expect(new URL(address, 'https://statusconcept.site').searchParams.get('product')).toBe(name)
    }
    expect(links)
      .toEqual(pieces.map(piece => [lang === 'pt' ? piece.ptName : piece.name, `/${lang}/product/${productSlug(piece.id)}/${piece.query || ''}`]))
  })
})

it.each([
  ['/en/products/dining/?type=sets', 'dining'], ['/pt/products?cat=dining&type=dining-set', 'dining'],
  ['/en/product/zanzibar-dining-set-teak-table/', 'dining'], ['/pt/product/bern/', 'bern'],
  ['/en/product/bella-dining-table-armchairs/?finish=dark-dark', 'bella-dining-table-armchairs'],
])('goes from %s to its place on the page', async (address, place) => {
  const seen = []
  Element.prototype.scrollIntoView = function () { seen.push(this.id) }
  render(<MemoryRouter initialEntries={[address]}><App /></MemoryRouter>)
  await screen.findByRole('region', { name: /Dining sets|Conjuntos de jantar/ }, { timeout: 15000 })
  await waitFor(() => expect(seen).toContain(place))
  delete Element.prototype.scrollIntoView
}, 20000)

it('goes to the dining sets again with the same link, and stays where it is with the other language', async () => {
  const seen = []
  Element.prototype.scrollIntoView = function () { seen.push(this.id) }
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: ['/en/images/#dining'] })
  render(<RouterProvider router={router} />)
  await screen.findByRole('region', { name: 'Dining sets' }, { timeout: 15000 })
  await waitFor(() => expect(seen).toEqual(['dining']))
  await act(() => router.navigate('/en/images/#dining', { replace: true }))
  await waitFor(() => expect(seen).toEqual(['dining', 'dining']))
  await act(() => router.navigate('/pt/images/#dining', { replace: true }))
  await screen.findByRole('region', { name: 'Conjuntos de jantar' })
  expect(seen).toHaveLength(2)
  delete Element.prototype.scrollIntoView
}, 20000)

it.each([
  ['en', 'dra5000', 'Teak Kitchen with Six-Burner Barbecue and Single Fridge', 'Open'],
  ['pt', 'dra5000', 'Cozinha em teca com churrasqueira de seis queimadores e frigorífico simples', 'Abrir'],
  ['pt', 'frigorifico simples', 'Cozinha em teca com churrasqueira de seis queimadores e frigorífico simples', 'Abrir'],
])('titles a photograph by what it shows in %s when searching for %s', async (lang, query, title, open) => {
  render(<ImageArchive pt={lang === 'pt'} />)
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: query } })
  const titles = () => [...document.querySelectorAll('.images-grid h2')].map(heading => heading.textContent)
  await waitFor(() => expect(titles()).toContain(title))
  expect(titles().filter(text => !text || /^(?:dsc|dra\d)/i.test(text))).toEqual([])
  fireEvent.click(screen.getAllByRole('button', { name: `${open} ${title}` })[0])
  expect((await screen.findByRole('dialog', { name: title })).querySelector(`img[alt="${title}"]`)).toBeTruthy()
})

it('shows every photograph again when the chosen letter does not exist in the other language', async () => {
  const { rerender } = render(<ImageArchive pt={false} />)
  fireEvent.click(await screen.findByRole('button', { name: 'W' }))
  await waitFor(() => expect(document.querySelector('.images-grid h2').textContent).toMatch(/^W/))
  rerender(<ImageArchive pt />)
  await screen.findByRole('group', { name: 'Filtrar por letra' })
  await waitFor(() => expect(document.querySelectorAll('.images-grid h2').length).toBeGreaterThan(10))
})

it('loads the archive in batches and resets the batch when filtering', () => {
  render(<ImageArchive pt={false} />)
  const gallery = screen.getByRole('region', { name: 'Image gallery' })
  expect(within(gallery).getAllByRole('article')).toHaveLength(36)
  fireEvent.click(screen.getByRole('button', { name: 'Load more images' }))
  expect(within(gallery).getAllByRole('article')).toHaveLength(72)
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Sicily' } })
  expect(within(gallery).getAllByRole('article').length).toBeLessThanOrEqual(36)
})
