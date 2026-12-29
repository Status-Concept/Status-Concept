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

it('dismisses the flyout on Escape even when the pointer opened it without moving focus', () => {
  mount()
  const products = screen.getByRole('link', { name: /Products/ })
  const previous = document.activeElement
  fireEvent.mouseEnter(products)
  expect(products.getAttribute('aria-expanded')).toBe('true')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(products.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(previous)
})

it('opens on Lounge, previews the category under the pointer and returns focus on Escape', async () => {
  mount('/pt/')
  const products = screen.getByRole('link', { name: /Products/ })
  expect(document.querySelector('.menu-subcategories')).toBeNull()
  fireEvent.mouseEnter(products)
  expect(products.getAttribute('aria-expanded')).toBe('true')
  const panel = document.getElementById(products.getAttribute('aria-controls'))
  const types = () => within(panel.querySelector('.menu-subcategories')).getAllByRole('link')
  expect(types().map(link => link.textContent)).toEqual(['Sofás', 'Sofás modulares', 'Cadeirões', 'Pufes'])
  expect(types()[1].getAttribute('href')).toBe('/pt/products/lounge/?type=modular')
  fireEvent.mouseEnter(within(panel).getByRole('link', { name: 'Dining' }))
  await waitFor(() => expect(types()).toHaveLength(5))
  expect(types()[4].getAttribute('href')).toBe('/pt/images/#dining')
  act(() => within(panel).getByRole('link', { name: 'Shade solutions' }).focus())
  expect(types()[0].getAttribute('href')).toBe('/pt/glatz-parasols/')
  fireEvent.keyDown(types()[0], { key: 'Escape' })
  expect(document.activeElement).toBe(products)
  expect(products.getAttribute('aria-expanded')).toBe('false')
  expect(document.querySelector('.catalogue-flyout')).toBeNull()
})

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

it('keeps the active menu alone and returns shortcut focus to the previous control', async () => {
  mount()
  const menu = document.body.appendChild(document.createElement('section'))
  menu.setAttribute('aria-modal', 'true')
  fireEvent.keyDown(document, { key: 'k', metaKey: true })
  expect(document.querySelector('.site-search-panel, .site-search-loading')).toBeNull()
  menu.remove()
  const previous = trigger()
  act(() => previous.focus())
  fireEvent.keyDown(previous, { key: 'k', metaKey: true })
  const input = await screen.findByRole('combobox')
  expect(document.activeElement).toBe(input)
  fireEvent.keyDown(input, { key: 'Escape' })
  await waitFor(() => expect(document.activeElement).toBe(previous))
})

it('returns touch focus to the magnifier even if the device did not focus it on tap', async () => {
  mount()
  const lens = screen.getByRole('button', { name: /search/i })
  fireEvent.click(lens, { detail: 1 })
  const input = await screen.findByRole('combobox')
  expect(document.activeElement).toBe(input)
  fireEvent.change(input, { target: { value: 'berlin' } })
  expect(input.value).toBe('berlin')
  fireEvent.click(screen.getByRole('button', { name: /close search/i }), { detail: 1 })
  await waitFor(() => expect(document.activeElement).toBe(lens))
  expect(lens.getAttribute('aria-expanded')).toBe('false')
})
