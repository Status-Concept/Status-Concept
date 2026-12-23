import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import App from '../App'
import { publicSearchProducts } from './productCatalog'
import { frameScenes, terraceScene, terraceScenes } from './terraceScenes'

afterEach(cleanup)

it('keeps every terrace illustration on a public product with responsive files', () => {
  expect(Object.keys(terraceScenes).length).toBeGreaterThan(0)
  for (const [id, image] of Object.entries(terraceScenes)) {
    expect(publicSearchProducts.filter(product => product.id === id), id).toHaveLength(1)
    expect(image).toMatch(new RegExp(`^/product-images/terrace/${id}(-v[23])?\\.webp$`))
    for (const file of [image, image.replace('.webp', '-w800.webp'), image.replace('.webp', '-w400.webp')]) expect(existsSync('public' + file), file).toBe(true)
  }
  expect(terraceScene('constructor')).toBeUndefined()
})

it('keeps an illustration for another frame only where the product is sold with that frame', () => {
  for (const [id, frames] of Object.entries(frameScenes)) {
    const product = publicSearchProducts.find(item => item.id === id)
    for (const [frame, image] of Object.entries(frames)) {
      expect(Object.keys(product.photosByFrame), id).toContain(frame)
      expect(frame).not.toBe(product.photographedFrame)
      expect(terraceScene(id, frame)).toBe(image)
      expect(image).not.toBe(terraceScene(id))
      for (const file of [image, image.replace('.webp', '-w800.webp'), image.replace('.webp', '-w400.webp')]) expect(existsSync('public' + file), file).toBe(true)
    }
  }
  // Any other finish has none, so the page never shows the wrong frame.
  expect(terraceScene('duna', 'Brown')).toBeUndefined()
  expect(terraceScene('athens', 'Beige')).toBeUndefined()
  expect(terraceScene('constructor', 'name')).toBeUndefined()
})

it('shows the Duna set on the terrace with the frame that is chosen', async () => {
  render(<MemoryRouter initialEntries={['/en/product/duna?frame=Beige']}><App /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Sooty', exact: true }, { timeout: 5000 })
  const thumbs = () => screen.getAllByRole('button', { name: /^View image \d+$/ })
  const main = () => screen.getByRole('button', { name: 'Open full-size image' }).querySelector('img').getAttribute('src')
  expect(main()).toBe('/product-images/studio/study-duna-beige.webp')
  fireEvent.click(thumbs().at(-1))
  expect(main()).toBe('/product-images/terrace/duna-beige.webp')
  expect(screen.getByText(/Digital illustration of a setting, made from the product photograph/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Brown', exact: true }))
  fireEvent.click(thumbs().at(-1))
  expect(main()).toBe('/product-images/terrace/duna-v2.webp')
})

it('shows the illustration last, labels it and keeps fabric previews on the studio photo', async () => {
  render(<MemoryRouter initialEntries={['/en/product/athens']}><App /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Sooty', exact: true }, { timeout: 5000 })
  const thumbs = screen.getAllByRole('button', { name: /^View image \d+$/ })
  expect(thumbs.at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
  expect(screen.queryByText(/Digital illustration of a setting/)).toBeNull()
  fireEvent.click(thumbs.at(-1))
  expect(await screen.findByText(/Digital illustration of a setting, made from the product photograph/, {}, { timeout: 3000 })).toBeTruthy()
  const main = () => screen.getByRole('button', { name: 'Open full-size image' }).querySelector('img')
  expect(main().getAttribute('src')).toContain('/product-images/terrace/athens')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  expect(main().getAttribute('src')).toContain('study-athens-sooty')
  expect(screen.queryByText(/Digital illustration of a setting/)).toBeNull()
  expect(screen.getAllByRole('button', { name: /^View image \d+$/ }).at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
})
