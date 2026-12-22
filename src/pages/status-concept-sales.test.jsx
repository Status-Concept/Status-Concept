import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

afterEach(cleanup)

it.each(['/sales', '/en/sales', '/pt/sales', '/en/product/local-product-12dcc5bab655'])('removes %s from the storefront', async path => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, { timeout: 15000 })
  expect(document.querySelector('a[href*="/sales"], .sales-catalogue, .rd-detail-layout')).toBeNull()
  expect(document.body.textContent).not.toMatch(/Sales 2026|Promoções 2026|Mesa retangular/i)
})
