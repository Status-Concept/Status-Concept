import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

afterEach(cleanup)
const slow = { timeout: 15000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const suggestions = async () => {
  const heading = await screen.findByRole('heading', { name: /You may also like|Pieces that work together/ }, slow)
  return { title: heading.textContent, names: within(heading.closest('section')).getAllByRole('heading', { level: 3 }).map(item => item.textContent) }
}

it('suggests the same family first, from any category', async () => {
  open('/en/product/berlin-sun-lounger')
  const { names } = await suggestions()
  expect(names[0]).toMatch(/Berlin/)
  expect(names.filter(name => /Berlin/.test(name)).length).toBeGreaterThan(2)
})

it('suggests chairs of other families with a dining table that has none of its own', async () => {
  open('/en/product/florida-dining')
  const { names } = await suggestions()
  expect(names[0]).toBe('Lisbon Dining Table')
  expect(names).toEqual(expect.arrayContaining(['Lisbon Dining Armchair', 'Celia Dining Armchair']))
  expect(names.filter(name => /set|bar/i.test(name))).toEqual([])
})

it('does not say that two parasols work together', async () => {
  open('/en/product/glatz-sombrano-s-plus')
  expect((await suggestions()).title).toBe('You may also like')
})

it.each([
  ['en', 'No longer in the collection', /Save to My Terrace/],
  ['pt', 'Já não faz parte da coleção', /Guardar no meu terraço/],
])('says in %s that an old product is no longer sold and does not ask for a quotation', async (lang, notice, save) => {
  open(`/${lang}/product/jamaica-slim-able`)
  expect(await screen.findByText(notice, {}, slow)).toBeTruthy()
  expect(document.querySelector('.statvs-product-actions')).toBeNull()
  expect(screen.queryByText(/based on/)).toBeNull()
  expect(screen.queryByRole('button', { name: save })).toBeNull()
  expect(screen.queryByText('Through the showroom team')).toBeNull()
})
