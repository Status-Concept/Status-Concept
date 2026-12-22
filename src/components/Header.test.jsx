import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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
  const portuguese = list.getByRole('button', { name: 'PT' })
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
  open().getByRole('button', { name: 'EN' }).focus()
  expect(languages()).toBeTruthy()
  act(() => screen.getByRole('button', { name: /search/i }).focus())
  expect(languages()).toBeNull()
})

it('says which language is chosen and changes it', () => {
  mount()
  const list = open()
  expect(list.getAllByRole('button').map(button => [button.textContent, button.getAttribute('aria-pressed')])).toEqual([['EN', 'true'], ['PT', 'false']])
  fireEvent.click(list.getByRole('button', { name: 'PT' }))
  expect(languages()).toBeNull()
  expect(trigger().textContent).toContain('PT')
})
