import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import App from '../App'
import { inspirationSets } from './inspirationSets'
import { routableProducts } from './productCatalog'
import { setScene, terraceScene, terraceScenes } from './terraceScenes'

afterEach(cleanup)

it('keeps every terrace illustration on a public product or a set of Inspiration, with responsive files', () => {
  expect(Object.keys(terraceScenes).length).toBeGreaterThan(0)
  for (const [id, image] of Object.entries(terraceScenes)) {
    // The double Bali is a choice of the page of the Bali, with a terrace of its own.
    expect(routableProducts.filter(product => !product.withdrawn && (product.id === id || product.finishes?.some(({ scene }) => scene === id))), id).toHaveLength(1)
    expect(image).toMatch(new RegExp(`^/product-images/terrace/${id}(-v[2-4])?\\.webp$`))
    for (const file of [image, image.replace('.webp', '-w800.webp'), image.replace('.webp', '-w400.webp')]) expect(existsSync('public' + file), file).toBe(true)
  }
  expect(terraceScene('constructor')).toBeUndefined()
})

it('shows the illustration of a set with the pieces of that set that have none', () => {
  const shown = [...new Set(inspirationSets.flatMap(({ pieces }) => pieces.map(({ id }) => id)))].filter(id => setScene(id))
  expect(shown).toHaveLength(8)
  for (const id of shown) {
    const scenes = inspirationSets.filter(({ pieces }) => pieces.some(piece => piece.id === id)).map(set => terraceScene(set.id))
    expect(scenes, id).toContain(setScene(id))
    expect(terraceScene(id), id).toBeUndefined()
  }
  // The tops in those pictures are not among the ones offered.
  expect(setScene('laguna-dining-table')).toBeUndefined()
})

it('shows the Duna set on the terrace in beige, from an old link to the brown one too', async () => {
  render(<MemoryRouter initialEntries={['/en/product/duna?frame=Brown']}><App /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Sooty', exact: true })
  const thumbs = () => screen.getAllByRole('button', { name: /^View photo \d+$/ })
  const main = () => screen.getByRole('button', { name: 'Open full-size photo' }).querySelector('img').getAttribute('src')
  expect(main()).toBe('/product-images/studio/study-duna-beige.webp')
  expect(thumbs()).toHaveLength(2)
  fireEvent.click(thumbs().at(-1))
  expect(main()).toBe('/product-images/terrace/duna-v3.webp')
  expect(screen.getByText(/AI illustration of a setting, made from the product photograph/)).toBeTruthy()
})

it('shows the illustration last, labels it and keeps fabric previews on the studio photo', async () => {
  render(<MemoryRouter initialEntries={['/en/product/athens']}><App /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Sooty', exact: true })
  const thumbs = screen.getAllByRole('button', { name: /^View photo \d+$/ })
  expect(thumbs.at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
  expect(screen.queryByText(/AI illustration of a setting/)).toBeNull()
  fireEvent.click(thumbs.at(-1))
  expect(await screen.findByText(/AI illustration of a setting, made from the product photograph/)).toBeTruthy()
  const main = () => screen.getByRole('button', { name: 'Open full-size photo' }).querySelector('img')
  expect(main().getAttribute('src')).toContain('/product-images/terrace/athens')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  expect(main().getAttribute('src')).toContain('study-athens-sooty')
  expect(screen.queryByText(/AI illustration of a setting/)).toBeNull()
  expect(screen.getAllByRole('button', { name: /^View photo \d+$/ }).at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
})
