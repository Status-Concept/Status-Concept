import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([['antigua', 'en'], ['antigua', 'pt'], ['oxford', 'en'], ['oxford', 'pt']])('uses the new %s film on the %s collection page', async (collection, lang) => {
  render(<MemoryRouter initialEntries={[`/${lang}/products?cat=lounge&collection=${collection}`]}><App /></MemoryRouter>)
  await screen.findAllByRole('article', {}, { timeout: 5000 })
  const video = document.querySelector('.collection-hero-banner video')
  expect(video?.querySelector('source').getAttribute('src')).toBe(`/videos/${collection}-collection-hero-20261105.mp4`)
  expect(video.getAttribute('poster')).toBe(`/videos/${collection}-collection-hero-20261105-poster.jpg`)
  // Every collection film plays the same way: silent, on repeat, with its own small button.
  expect(video.loop && !video.controls && video.muted && video.hasAttribute('playsinline')).toBe(true)
  expect(screen.getByRole('button', { name: lang === 'pt' ? 'Reproduzir vídeo' : 'Play video' }).parentElement).toBe(video.parentElement)
})

it('uses the Antigua poster for reduced motion', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(<MemoryRouter initialEntries={['/en/products?cat=lounge&collection=antigua']}><App /></MemoryRouter>)
  await screen.findAllByRole('article', {}, { timeout: 5000 })
  expect(document.querySelector('.collection-hero-banner video')).toBeNull()
  expect(document.querySelector('.collection-hero-banner img').getAttribute('src')).toBe('/videos/antigua-collection-hero-20261105-poster.jpg')
})

it.each([
  ['Sicily', 'collection-covers/sicily-v3'],
  ['Luanda', 'collection-covers/luanda'],
  ['Berlin', 'collection-covers/berlin-v2'],
  ['Antigua', 'collection-covers/antigua-v2'],
  ['Oxford', 'collection-covers/oxford'],
])('uses the white cover for the %s collection card', async (name, path) => {
  render(<MemoryRouter initialEntries={['/en/products?cat=lounge&browse=collections']}><App /></MemoryRouter>)
  const card = await screen.findByRole('link', { name: new RegExp(name) })
  expect(card.querySelector('img').getAttribute('src')).toBe('/product-images/' + path + '.webp')
})
