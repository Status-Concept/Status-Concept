import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import Header from './Header'

const search = vi.hoisted(() => ({ missing: true }))
vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
vi.mock('./SearchPanel', () => ({
  default: () => {
    if (search.missing) throw new Error('missing file')
    return <p>Search panel</p>
  },
}))

beforeEach(() => { search.missing = true; vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

const mount = path => render(<MemoryRouter initialEntries={[path]}><AuthProvider><FavoritesProvider>
  <Header onOpenMenu={() => {}} /></FavoritesProvider></AuthProvider></MemoryRouter>)

it.each([
  ['/en/contact', 'Search', 'The search could not be opened.', 'Reload the page', 'Close'],
  ['/pt/contact', 'Pesquisar', 'Não foi possível abrir a pesquisa.', 'Recarregar a página', 'Fechar'],
])('says that the search failed at %s and tries again on the next click', async (path, name, message, reload, close) => {
  mount(path)
  const trigger = screen.getByRole('button', { name })
  fireEvent.click(trigger)
  expect((await screen.findByRole('alert')).textContent).toBe(message)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: reload }))

  fireEvent.click(screen.getByRole('button', { name: close }))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  search.missing = false
  fireEvent.click(trigger)
  expect(await screen.findByText('Search panel')).toBeTruthy()
})

it('closes the notice with Escape', async () => {
  mount('/en/contact')
  fireEvent.click(screen.getByRole('button', { name: 'Search' }))
  await screen.findByRole('alert')
  fireEvent.keyDown(document.activeElement, { key: 'Escape' })
  expect(screen.queryByRole('alert')).toBeNull()
})
