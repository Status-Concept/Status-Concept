import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'
import { hasPortuguese, loadPortuguese } from '../utils/portuguese'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
vi.mock('../utils/reloadOnce', () => ({ reloadOnce: () => false, isReloading: () => false }))
vi.mock('../utils/portuguese', async original => ({ ...await original(), hasPortuguese: vi.fn(() => false), loadPortuguese: vi.fn() }))
afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('stays in English and says why when the Portuguese texts cannot come, and asks for them again later', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  loadPortuguese.mockRejectedValueOnce(new Error('offline')).mockImplementation(async () => { hasPortuguese.mockReturnValue(true) })
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: ['/en/cookies/?a=1'] })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 1 })
  await act(() => router.navigate('/pt/cookies/?a=1'))
  expect((await screen.findByRole('alert')).textContent).toMatch(/português.*Portuguese/)
  expect(router.state.location.pathname + router.state.location.search).toBe('/en/cookies/?a=1')
  expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
  await act(() => router.navigate('/pt/cookies/?a=1'))
  await waitFor(() => expect(loadPortuguese).toHaveBeenCalledTimes(2))
  expect(router.state.location.pathname).toBe('/pt/cookies/')
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
}, 15000)
