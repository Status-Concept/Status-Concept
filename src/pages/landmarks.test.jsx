import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { askedProduct } from '../utils/enquiryPath'
import App from '../App'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))

afterEach(cleanup)
const slow = { timeout: 15000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

it.each(['/en/contact', '/en/about', '/en/glatz-parasols'])('has one main region on %s, with the page inside', async path => {
  open(path)
  const main = await screen.findByRole('main', {}, slow)
  expect(document.querySelectorAll('main')).toHaveLength(1)
  expect(main.closest('#main')).toBeTruthy()
  expect(within(main).getAllByRole('heading').length).toBeGreaterThan(0)
  expect(within(main).queryByRole('contentinfo')).toBeNull()
})

it.each([['en', 'See the modular kitchens', 'Built-in kitchens'], ['pt', 'Ver cozinhas modulares', 'Cozinhas de encastrar']])('keeps the empty built-in kitchens page out of the way in %s', async (lang, back, enquiry) => {
  open(`/${lang}/products?cat=kitchen`)
  await screen.findAllByRole('article', {}, slow)
  expect(screen.queryByRole('button', { name: /built-in|encastr/i })).toBeNull()
  cleanup()
  // An old link still opens it, with its photograph and a way out.
  open(`/${lang}/products?cat=kitchen&mode=built-in`)
  expect((await screen.findByRole('link', { name: back }, slow)).getAttribute('href')).toBe(`/${lang}/products/outdoor-kitchens/`)
  expect(document.querySelector('.prod-banner img')).toBeTruthy()
  const ask = screen.getByRole('link', { name: /Ask the showroom|Pedir informações/ }).getAttribute('href')
  expect(askedProduct(new URL(ask, 'http://localhost').searchParams, lang === 'pt')).toBe(enquiry)
})

it.each([['en', 'Mon – Sat', 'Sunday: Closed'], ['pt', 'Segunda a sábado', 'Domingo: encerrado']])('says when the showrooms are open, in a sentence of the language (%s)', async (lang, days, closed) => {
  open(`/${lang}/about`)
  const notices = await screen.findAllByText(closed, {}, slow)
  expect(notices).toHaveLength(2)
  for (const notice of notices) {
    expect(notice.closest('.statvs-showroom-hours').textContent).toMatch(new RegExp(`^${days} · .+ ${closed}$`))
  }
})
