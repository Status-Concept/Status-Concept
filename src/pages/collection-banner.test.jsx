import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { productIdFromSlug } from '../utils/productSlugs'
import App from '../App'

afterEach(cleanup)

const open = async (address, title) => {
  render(<MemoryRouter initialEntries={[`/en/products/${address}`]}><App /></MemoryRouter>)
  expect(await screen.findByRole('heading', { level: 1, name: title }, { timeout: 4000 })).toBeTruthy()
  const image = document.querySelector('.collection-hero-banner img')
  const pieces = [...document.querySelectorAll('article.rd-product-card .rd-card-link')].map(link => productIdFromSlug(link.getAttribute('href').split('/product/')[1].replace('/', '')))
  return { banner: image?.getAttribute('src'), pieces }
}

it.each([
  ['dining?collection=lisbon', 'Lisbon'],
  ['dining?collection=laguna', 'Laguna'],
  ['dining?collection=reno', 'Reno'],
  ['dining?collection=bella', 'Bella'],
  ['sun-loungers?collection=crete', 'Crete'],
])('opens %s with one of its own pieces, not another collection', async (address, title) => {
  const { banner, pieces } = await open(address, title)
  expect(pieces.length).toBeGreaterThan(0)
  expect(pieces.some(id => banner.includes(id)), `${banner} shows none of ${pieces}`).toBe(true)
})
