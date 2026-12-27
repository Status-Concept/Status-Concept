import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { inspirationSets, renoBarSet } from '../data/inspirationSets'
import { pageProduct } from '../data/productPages'
import { terraceScene } from '../data/terraceScenes'
import { productIdFromSlug } from '../utils/productSlugs'

afterEach(cleanup)

const open = async (address, title) => {
  render(<MemoryRouter initialEntries={[`/en/products/${address}`]}><App /></MemoryRouter>)
  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy()
  const image = document.querySelector('.collection-photo img')
  const pieces = [...document.querySelectorAll('.collection-pieces a')].map(link => productIdFromSlug(new URL(link.href).searchParams.get('piece')))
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
  // A photograph of a set counts when every piece in it is of the collection.
  const renoBar = { id: renoBarSet, image: renoBarSet, pieces: [{ id: 'local-product-3bc4a92b4f03' }, { id: 'reno-bar-chair' }] }
  const set = [...inspirationSets, renoBar].find(({ id, image }) => banner.includes(image) || banner === terraceScene(id))
  expect(set ? set.pieces.every(({ id }) => pieces.includes(id)) : pieces.some(id => banner.includes(id) || pageProduct(id).images.includes(banner)),
    `${banner} shows none of ${pieces}`).toBe(true)
})
