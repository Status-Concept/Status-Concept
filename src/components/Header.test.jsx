import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import Header from './Header'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))

afterEach(cleanup)

const mount = (path = '/en/contact') => render(<MemoryRouter initialEntries={[path]}><AuthProvider><FavoritesProvider>
  <Header onOpenMenu={() => {}} /></FavoritesProvider></AuthProvider></MemoryRouter>)
const trigger = () => screen.getByRole('button', { name: /Choose language|Escolher idioma/ })
const languages = () => screen.queryByRole('group', { name: /Languages|Idiomas/ })
const open = () => { fireEvent.click(trigger()); return within(languages()) }

it('closes the languages with Escape and gives the focus back to the button', () => {
  mount()
  expect(trigger().getAttribute('aria-expanded')).toBe('false')
  const list = open()
  expect(trigger().getAttribute('aria-expanded')).toBe('true')
  const portuguese = list.getByRole('button', { name: 'Português' })
  portuguese.focus()
  fireEvent.keyDown(portuguese, { key: 'Escape' })
  expect(languages()).toBeNull()
  expect(document.activeElement).toBe(trigger())
})

it('closes the languages when the visitor clicks or moves the focus elsewhere', () => {
  mount()
  open()
  fireEvent.pointerDown(languages())
  expect(languages()).toBeTruthy()
  fireEvent.pointerDown(document.body)
  expect(languages()).toBeNull()
  open().getByRole('button', { name: 'English' }).focus()
  expect(languages()).toBeTruthy()
  act(() => screen.getByRole('button', { name: /search/i }).focus())
  expect(languages()).toBeNull()
})

it('says which language is chosen and changes it', () => {
  mount()
  const list = open()
  expect(list.getAllByRole('button').map(button => [button.textContent, button.getAttribute('aria-pressed')])).toEqual([['English', 'true'], ['Português', 'false']])
  fireEvent.click(list.getByRole('button', { name: 'Português' }))
  expect(languages()).toBeNull()
  expect(trigger().textContent).toContain('PT')
})

it('puts the other language in the place of this page, with the same filters and data', () => {
  let place, go
  const Spy = () => { place = useLocation(); go = useNavigate(); return null }
  render(<MemoryRouter initialEntries={['/en/about/', { pathname: '/en/contact/', search: '?enquiry=1', hash: '#form', state: { product: 'Teak' } }]}><AuthProvider><FavoritesProvider>
    <Header onOpenMenu={() => {}} /><Spy /></FavoritesProvider></AuthProvider></MemoryRouter>)
  fireEvent.click(open().getByRole('button', { name: 'Português' }))
  expect([place.pathname, place.search, place.hash, place.state]).toEqual(['/pt/contact/', '?enquiry=1', '#form', { product: 'Teak' }])
  act(() => go(-1))
  expect(place.pathname).toBe('/en/about/')
})

it('does not open the search behind an enlarged photograph', async () => {
  mount()
  const photo = document.body.appendChild(document.createElement('dialog'))
  photo.setAttribute('open', '')
  fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
  expect(document.querySelector('.site-search-panel, .site-search-loading')).toBeNull()
  photo.remove()
  fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
  await waitFor(() => expect(document.querySelector('.site-search-panel, .site-search-loading')).toBeTruthy())
})
