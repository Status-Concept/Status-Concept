import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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
