import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'
import { routableProducts } from '../data/productCatalog'
import { productHasImage } from '../utils/productList'

const slow = { timeout: 15000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

afterEach(() => { cleanup(); localStorage.clear() })

// Products without a photograph always close the list, whatever the order.
const withoutPhoto = new Set(routableProducts.filter(product => !productHasImage(product))
  .flatMap(product => [product.name, product.ptName]))
const titles = () => [...document.querySelectorAll(':is(h2, h3) .rd-card-link')].map(link => link.textContent)
  .filter(title => !withoutPhoto.has(title))

it.each([['en', 'Name (A–Z)'], ['pt', 'Nome (A–Z)']])('sorts the %s catalogue by the name on the card', async (lang, option) => {
  // The collections joined in one card stand among the pieces.
  open(`/${lang}/products?cat=lounge`)
  const sort = (await screen.findByRole('option', { name: option }, slow)).closest('select')
  const before = titles()
  fireEvent.change(sort, { target: { value: 'name' } })
  await waitFor(() => expect(titles()).not.toEqual(before))
  expect(titles().length).toBeGreaterThan(10)
  expect(titles()).toEqual([...titles()].sort((a, b) => a.localeCompare(b, lang, { numeric: true })))
})

it.each([['en', 'Piece or project'], ['pt', 'Peça ou projeto']])('lists the %s bespoke pieces by the name on screen', async (lang, label) => {
  open(`/${lang}/fabric-library`)
  fireEvent.click(await screen.findByRole('button', { name: lang === 'pt' ? 'A sua seleção' : 'Your palette' }, slow))
  const [first, ...names] = within(await screen.findByLabelText(label, {}, slow)).getAllByRole('option').map(option => option.textContent)
  expect(first).toMatch(/bespoke|medida/)
  expect(names.length).toBeGreaterThan(10)
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, lang, { numeric: true })))
})
