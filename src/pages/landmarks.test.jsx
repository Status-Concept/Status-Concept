import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'

const insert = vi.hoisted(() => vi.fn(async () => ({ error: null })))
// Here the enquiry really has a server to go to.
vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: async () => ({
    from: () => ({ insert }),
    auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  }),
}))

afterEach(() => { cleanup(); insert.mockClear() })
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

it.each([['en', 'Kitchen types'], ['pt', 'Tipos de cozinha']])('says which kitchen type is chosen in %s', async (lang, label) => {
  open(`/${lang}/products?cat=kitchen`)
  const types = await screen.findByRole('group', { name: label }, slow)
  const state = () => within(types).getAllByRole('button').map(button => button.getAttribute('aria-pressed'))
  expect(state()).toEqual(['true', 'false'])
  fireEvent.click(within(types).getAllByRole('button')[1])
  await waitFor(() => expect(state()).toEqual(['false', 'true']))
  expect(screen.queryByRole('tab')).toBeNull()
})
