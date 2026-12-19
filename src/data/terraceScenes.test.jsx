import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import App from '../App'
import { publicSearchProducts } from './productCatalog'
import { terraceScene, terraceScenes } from './terraceScenes'

afterEach(cleanup)

it('keeps every terrace illustration on a public product with responsive files', () => {
  expect(Object.keys(terraceScenes).length).toBeGreaterThan(0)
  for (const [id, image] of Object.entries(terraceScenes)) {
    expect(publicSearchProducts.filter(product => product.id === id), id).toHaveLength(1)
    expect(image).toBe(`/product-images/terrace/${id}.webp`)
    for (const file of [image, image.replace('.webp', '-w800.webp'), image.replace('.webp', '-w400.webp')]) expect(existsSync('public' + file), file).toBe(true)
  }
  expect(terraceScene('constructor')).toBeUndefined()
})

it('shows the illustration last, labels it and keeps fabric previews on the studio photo', async () => {
  render(<MemoryRouter initialEntries={['/en/product/athens']}><App /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Sooty', exact: true }, { timeout: 5000 })
  const thumbs = screen.getAllByRole('button', { name: /^View image \d+$/ })
  expect(thumbs.at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
  expect(screen.queryByText(/Digital illustration of a setting/)).toBeNull()
  fireEvent.click(thumbs.at(-1))
  console.log('DIAG pressed', screen.getAllByRole('button', { name: /^View image \d+$/ }).map(b => b.getAttribute('aria-pressed')).join(','), '| status', [...document.querySelectorAll('[role=status]')].map(n => n.textContent.slice(0, 60)).join(' / '), '| lede', [...document.querySelectorAll('.rd-lede')].map(n => n.textContent.slice(0, 50)).join(' / '), '| h1', document.querySelector('h1')?.textContent)
  expect(await screen.findByText(/Digital illustration of a setting, made from the product photograph/, {}, { timeout: 3000 })).toBeTruthy()
  const main = () => screen.getByRole('button', { name: 'Open full-size image' }).querySelector('img')
  expect(main().getAttribute('src')).toContain('/product-images/terrace/athens')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  expect(main().getAttribute('src')).toContain('study-athens-sooty')
  expect(screen.queryByText(/Digital illustration of a setting/)).toBeNull()
  expect(screen.getAllByRole('button', { name: /^View image \d+$/ }).at(-1).querySelector('img').getAttribute('src')).toContain('/product-images/terrace/athens')
})
