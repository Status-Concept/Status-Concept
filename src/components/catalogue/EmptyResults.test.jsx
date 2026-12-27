import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { publicSearchProducts } from '../../data/productCatalog'
import { popularSearches } from '../../utils/productSearch'
import { EmptyList, EmptySearch } from './EmptyResults'

afterEach(cleanup)
const linkOf = (element, name) => {
  render(<MemoryRouter initialEntries={['/pt/products/']}>{element}</MemoryRouter>)
  return new URL(screen.getByRole('link', { name }).href)
}

it.each([['shade', 'Soluções de sombra', 'Shade Solutions'], ['kitchen', 'Cozinhas de exterior', 'Outdoor Kitchens'], ['lounge', 'Lounge', 'Outdoor Furniture']])(
  'asks about an empty %s list with its interest already chosen, in both languages', (category, categoryName, interest) => {
    const { searchParams } = linkOf(<EmptyList category={category} categoryName={categoryName} collections={[]} filtered pt />, /Pedir informações/)
    expect(searchParams.get('interest')).toBe(interest)
    expect(searchParams.get('product_pt') || searchParams.get('product')).toBe(categoryName)
  })

it('takes the words of a search with no results to the form', () => {
  const { pathname, searchParams } = linkOf(<EmptySearch query="banheira de pedra" pt />, /Ask the showroom team/)
  expect([pathname, searchParams.get('searched')]).toEqual(['/pt/contact/', 'banheira de pedra'])
})

it.each([
  ['mesa para 6', 'Mesa'], ['Dining set for 6', 'Dining set'], ['6 seater dining table', 'Dining table'], ['sofá de quatro lugares', 'Sofá'], ['table for six people', 'Table'], ['shade 6 people', 'Shade'],
])('offers "%s" without the number of people first', (query, wider) => {
  render(<MemoryRouter initialEntries={['/pt/products/']}><EmptySearch query={query} products={publicSearchProducts} pt /></MemoryRouter>)
  expect(screen.getAllByRole('button')[0].textContent).toBe(wider)
})

it.each(['banheira de pedra', 'banheira para 6'])('offers only the popular searches when "%s" finds nothing without a number either', query => {
  render(<MemoryRouter initialEntries={['/pt/products/']}><EmptySearch query={query} products={publicSearchProducts} pt /></MemoryRouter>)
  expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual(popularSearches.pt)
})
