import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'
import { heroImages } from '../data/homeHero'
import { publicSearchProducts } from '../data/productCatalog'

const open = async path => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 })
}

afterEach(cleanup)

it.each(['/en/after-care', '/pt/after-care'])('shows a piece that is on sale on %s', async path => {
  await open(path)
  const src = document.querySelector('.terrace-guide > img').getAttribute('src')
  expect(publicSearchProducts.some(product => product.images?.includes(src))).toBe(true)
})

it('tells the story with a photograph of the showroom', async () => {
  await open('/en/about')
  expect(document.querySelector('.statvs-showroom-since img').getAttribute('src')).toBe('/photography/showroom-quinta-2-1440.webp')
})

it.each(['/en/after-care', '/en/projects'])('asks for a photograph as wide as it is drawn on %s', async path => {
  await open(path)
  const photograph = document.querySelector('.terrace-guide > img')
  expect(photograph.sizes).toBe('(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 100vw, max(1300px, 48vw)')
  expect(photograph.srcset).toContain('1440w')
})

it('places the wide home photographs on whole pieces on a tall screen', () => {
  // Only the Miami and Lisbon terrace uses the default centre crop.
  expect(heroImages.filter(image => !image.portraitPosition).map(image => image.pieces.map(([name]) => name))).toEqual([['Miami', 'Lisbon']])
})
