import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'
import { illustratedPhotos } from './illustratedPhotos'
import { publicSearchProducts } from './productCatalog'
import { pageProduct } from './productPages'
import { isIllustrated } from '../utils/productList'
import { productThumbnail } from '../utils/productThumbnail'

const slow = { timeout: 10000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const words = { en: 'AI illustration', pt: 'Ilustração IA' }

afterEach(cleanup)

it('lists only pictures that are in the repository, once each', () => {
  expect(new Set(illustratedPhotos).size).toBe(illustratedPhotos.length)
  for (const picture of illustratedPhotos) expect(existsSync('public' + picture), picture).toBe(true)
})

it('says so on the card of every piece whose page opens on an AI picture', () => {
  // The kitchens carry the mark in their own data.
  const drawn = publicSearchProducts.filter(({ category }) => category !== 'kitchen').filter(({ id }) => {
    const { publishedCorrection, images = [], settingImage } = pageProduct(id) || {}
    return publishedCorrection && images[0] !== settingImage
  })
  expect(drawn.map(({ id }) => id)).toContain('bali')
  for (const product of drawn) expect(isIllustrated(product), product.id).toBe(true)
})

it.each(['en', 'pt'])('says so on the page while the AI picture is shown, and not on the photograph (%s)', async lang => {
  open(`/${lang}/product/bella-dining-table`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const label = () => [...document.querySelectorAll('main .rd-lede')].some(line => line.textContent.startsWith(words[lang] + '.'))
  expect(label()).toBe(true)
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[1])
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/catalogue-photos/bella-dining-1')
  expect(label()).toBe(false)
})

it.each(['en', 'pt'])('says so on the card of a piece with an AI picture, and on no card with a photograph (%s)', async lang => {
  open(`/${lang}/products/dining`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const dining = publicSearchProducts.filter(({ category }) => category === 'dining')
  const drawn = dining.filter(product => illustratedPhotos.includes(productThumbnail(product)))
  expect(drawn.map(({ id }) => id)).toContain('round-dining-table')
  const cards = [...document.querySelectorAll('main .rd-card-link')].map(link => ({
    name: link.textContent, says: link.closest('article, li, .rd-card').textContent.includes(words[lang]),
  }))
  const nameOf = product => (lang === 'pt' && product.ptName) || product.name
  for (const product of dining) {
    const card = cards.find(({ name }) => name === nameOf(product))
    if (card) expect(card.says, product.id).toBe(drawn.includes(product))
  }
  expect(cards.filter(({ says }) => says).length).toBeGreaterThan(0)
})
