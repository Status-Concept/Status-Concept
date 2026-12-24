import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

afterEach(cleanup)

const wait = { timeout: 30000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const levels = () => [...document.querySelectorAll('main :is(h1, h2, h3, h4)')].map(heading => Number(heading.tagName[1]))

it.each(['Lisbon', 'cadeira', 'berlin'])('opens all the pieces that the button of a category counts: %s', async query => {
  open(`/en/products?q=${query}&family=bella&type=sofa&subcat=rope`)
  const button = await screen.findByRole('button', { name: query === 'berlin' ? /^Lounge\s*\d+$/ : /^Dining\s*\d+$/ }, wait)
  const count = Number(button.textContent.match(/\d+$/)[0])
  fireEvent.click(button)
  expect(await screen.findAllByRole('article')).toHaveLength(count)
}, 40000)

it.each([['carbon-line-teak', 25], ['teak-carbon-line', 25], ['teak', 12]])('opens the kitchen range %s', async (key, count) => {
  open(`/en/products?cat=kitchen&collection=${key}`)
  expect(await screen.findAllByRole('article', {}, wait)).toHaveLength(count)
}, 40000)

it('says that a kitchen range is no longer here instead of showing all the kitchens', async () => {
  open('/pt/products?cat=kitchen&collection=zzz')
  expect(await screen.findByText(/^Esta gama já não está disponível/, {}, wait)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Teak Carbon Line' }).getAttribute('href')).toBe('/pt/products/outdoor-kitchens/?collection=carbon-line-teak')
  expect(screen.queryAllByRole('article')).toHaveLength(0)
}, 40000)

it('takes a sign alone as no search at all', async () => {
  open('/en/products?q=!')
  expect(await screen.findByRole('heading', { level: 1 }, wait)).toBeTruthy()
  expect(screen.queryByText(/Search results/)).toBeNull()
}, 40000)

it('goes down one level of heading at a time when a search names a collection', async () => {
  open('/en/products?q=berlin')
  expect(await screen.findByRole('heading', { name: 'Berlin', level: 2 }, wait)).toBeTruthy()
  expect(levels().filter((level, index, all) => index && level > all[index - 1] + 1)).toEqual([])
}, 40000)
