import { StrictMode, useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import ScrollToTop from '../ScrollToTop'
import { useBackToClose } from './useBackToClose'

const touch = matches => vi.stubGlobal('matchMedia', () => ({ matches }))
const back = () => act(async () => {
  const moved = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
  window.history.back()
  await moved
})

function Menu() {
  const [open, setOpen] = useState(false)
  useBackToClose(open, () => setOpen(false))
  return open
    ? <><p>Menu</p><button onClick={() => setOpen(false)}>Close</button><Link to="/contact" onClick={() => setOpen(false)}>Contact</Link></>
    : <button onClick={() => setOpen(true)}>Open</button>
}
const page = () => render(<StrictMode><BrowserRouter><ScrollToTop /><Routes>
  <Route path="/start" element={<Link to="/product">Product</Link>} />
  <Route path="/product" element={<><h1>Piece</h1><Menu /></>} />
  <Route path="/contact" element={<h1>Contact page</h1>} />
</Routes></BrowserRouter></StrictMode>)

beforeEach(() => {
  vi.stubGlobal('scrollTo', () => {})
  window.history.pushState(null, '', '/start')
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('closes the menu with Back on a phone and leaves the page with the next one', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Product'))
  fireEvent.click(screen.getByText('Open'))
  await back()
  expect(screen.queryByText('Menu')).toBeNull()
  expect(screen.getByText('Piece')).toBeTruthy()
  await back()
  expect(screen.queryByText('Piece')).toBeNull()
})

it('takes its step away when the menu closes with the button', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Product'))
  fireEvent.click(screen.getByText('Open'))
  expect(window.history.state.overlay).toBe(true)
  fireEvent.click(screen.getByText('Close'))
  await waitFor(() => expect(window.history.state.overlay).toBeUndefined())
  await back()
  expect(screen.queryByText('Piece')).toBeNull()
})

it('goes back once from a page opened in the menu', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Product'))
  fireEvent.click(screen.getByText('Open'))
  fireEvent.click(screen.getByText('Contact'))
  expect(screen.getByText('Contact page')).toBeTruthy()
  await back()
  await waitFor(() => expect(window.history.state.overlay).toBeUndefined())
  expect(screen.getByText('Piece')).toBeTruthy()
  expect(screen.queryByText('Menu')).toBeNull()
  await back()
  expect(screen.queryByText('Piece')).toBeNull()
})

it('leaves the history of a computer alone', () => {
  touch(false)
  page()
  fireEvent.click(screen.getByText('Product'))
  const steps = window.history.length
  fireEvent.click(screen.getByText('Open'))
  expect(window.history.length).toBe(steps)
})
