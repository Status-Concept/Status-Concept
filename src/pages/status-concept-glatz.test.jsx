import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { productSlug } from '../utils/productSlugs'

const published = new Set(routableProducts.map(product => product.id))
const categories = ['Side-mast parasols', 'Aluminium centre-pole', 'Wood & wood look', 'VITA® Line', 'Windproof parasols', 'Giant parasols']

afterEach(cleanup)

const open = async (lang) => {
  render(<MemoryRouter initialEntries={[`/${lang}/glatz-parasols`]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1, name: /Glatz/ })
}
const cards = () => [...document.querySelectorAll('.rd-product-card')]
const productId = card => card.querySelector('a[href*="/product/"]')?.getAttribute('href').split('/product/')[1].replace('/', '')

it('never links a card to a product without a page', async () => {
  await open('en')
  const linked = new Set()
  for (const name of categories) {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))
    expect(cards().length).toBeGreaterThan(0)
    for (const card of cards()) {
      const id = productId(card)
      if (id) {
        expect(published.has(id), id).toBe(true)
        linked.add(id)
      } else {
        const ask = card.querySelector('a')
        expect(ask.textContent).toMatch(/^Ask the showroom: ./)
        const { searchParams } = new URL(ask.href)
        expect([searchParams.get('product'), searchParams.get('interest')]).toEqual([card.querySelector('h3').textContent, 'Shade Solutions'])
      }
    }
  }
  // Every Glatz parasol on sale is reached from here.
  expect([...linked].sort()).toEqual(publicSearchProducts.filter(({ id }) => id.startsWith('glatz-')).map(({ id }) => productSlug(id)).sort())
})

it('shows the published models first and asks in Portuguese', async () => {
  await open('pt')
  expect(cards().every(productId)).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: /Windproof|antivento/ }))
  const asks = cards().map(card => !productId(card))
  expect(asks).toEqual([false, false, false, false, true])
  expect(cards().at(-1).querySelector('a').textContent).toBe('Perguntar ao showroom: FORTELLO® Pro')
})

it('writes the registered sign on the cards and on the product page', async () => {
  await open('en')
  const names = []
  for (const name of categories) {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))
    names.push(...cards().map(card => card.querySelector('h3').textContent))
  }
  expect(names).toContain('CASTELLO® Pro')
  expect(names.filter(name => name.includes('(R)'))).toEqual([])
  cleanup()
  render(<MemoryRouter initialEntries={['/en/product/glatz-castello-pro']}><App /></MemoryRouter>)
  expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('CASTELLO® Pro')
})
