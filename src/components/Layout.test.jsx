import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
  await waitFor(() => expect(document.activeElement).toBe(menu.getByRole('button', { name: 'Close menu' })))
  const contact = menu.getByRole('link', { name: 'Contact' })
  contact.focus()
  act(() => redraw())
  expect(screen.getByText('Slide 1')).toBeTruthy()
  // The menu takes the focus in a timer of 0 ms. One started after it ends after it.
  await act(() => new Promise(resolve => setTimeout(resolve, 0)))
  expect(document.activeElement).toBe(contact)
})

it('changes page with a soft entrance, but not when it takes the place of the drawn first screen', () => {
  const animate = vi.fn(() => ({ cancel: () => {} }))
  Element.prototype.animate = animate
  const open = () => { render(<MemoryRouter initialEntries={['/en/contact']}><AuthProvider><FavoritesProvider><Layout><p>Page</p></Layout></FavoritesProvider></AuthProvider></MemoryRouter>); cleanup() }
  const drawn = document.body.appendChild(document.createElement('div'))
  drawn.id = 'opening'
  drawn.getClientRects = () => [{}]
  open()
  expect(animate).not.toHaveBeenCalled()
  drawn.remove()
  open()
  expect(animate).toHaveBeenCalled()
  delete Element.prototype.animate
})
