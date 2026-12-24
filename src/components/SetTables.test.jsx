import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import App from '../App'
import { setsWithTable } from '../data/setTables'
import { publicSearchProducts } from '../data/productCatalog'

it('links the coffee tables of our sets from the list of coffee tables', async () => {
  expect([...setsWithTable].filter(id => !publicSearchProducts.some(product => product.id === id))).toEqual([])
  render(<MemoryRouter initialEntries={['/en/products/coffee-side-tables']}><App /></MemoryRouter>)
  const section = await screen.findByRole('region', { name: 'Coffee tables in our sets' }, { timeout: 15000 })
  expect(within(section).getAllByRole('link')).toHaveLength(setsWithTable.size)
  expect(within(section).getByRole('link', { name: 'Tokyo Lounge Set' }).getAttribute('href')).toBe('/en/product/tokyo-lounge/')
}, 20000)
