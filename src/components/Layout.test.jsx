import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import Layout from './Layout'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
afterEach(cleanup)

it('leaves the focus where it is in the menu while the page behind it changes', async () => {
  let redraw
  const Page = () => {
    const [slide, setSlide] = useState(0)
    redraw = () => setSlide(slide + 1)
    return <Layout><p>Slide {slide}</p></Layout>
  }
  render(<MemoryRouter initialEntries={['/en']}><AuthProvider><FavoritesProvider><Page /></FavoritesProvider></AuthProvider></MemoryRouter>)
  fireEvent.click(screen.getByLabelText('Open menu'))
  const menu = within(screen.getByRole('dialog', { name: 'Navigation menu' }))
  await act(() => new Promise(resolve => setTimeout(resolve, 10)))
  expect(document.activeElement).toBe(menu.getByRole('button', { name: 'Close menu' }))
  const contact = menu.getByRole('link', { name: 'Contact' })
  contact.focus()
  act(() => redraw())
  await act(() => new Promise(resolve => setTimeout(resolve, 10)))
  expect(screen.getByText('Slide 1')).toBeTruthy()
  expect(document.activeElement).toBe(contact)
})
