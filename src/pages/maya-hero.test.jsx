import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

afterEach(cleanup)

it.each([
  ['en', /no longer available/, 'Collections'],
  ['pt', /já não está disponível/, 'Coleções'],
])('says that the discontinued MAYA collection is gone and offers the others in %s', async (lang, notice, label) => {
  render(<MemoryRouter initialEntries={[`/${lang}/products?cat=lounge&collection=maya`]}><App /></MemoryRouter>)
  expect(await screen.findByText(notice, {}, { timeout: 15000 })).toBeTruthy()
  const links = within(screen.getByRole('navigation', { name: label })).getAllByRole('link')
  expect(links.map(link => link.getAttribute('href'))).toContain(`/${lang}/products/lounge/?collection=sicily`)
  expect(screen.queryByRole('heading', { name: /maya/i })).toBeNull()
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  expect(document.querySelector('.collection-hero-banner')).toBeNull()
})
