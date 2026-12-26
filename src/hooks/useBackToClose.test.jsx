import { StrictMode, useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import ScrollToTop from '../ScrollToTop'
import { useBackToClose } from './useBackToClose'

const touch = matches => vi.stubGlobal('matchMedia', () => ({ matches }))
const step = go => act(async () => {
  const moved = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
  go()
  await moved
})
const back = () => step(() => window.history.back())

function Menu() {
  const [open, setOpen] = useState(false)
  useBackToClose(open, () => setOpen(false))
  return open
    ? <><p>Menu</p><button onClick={() => setOpen(false)}>Close</button><Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
      <Link to="/product" onClick={() => setOpen(false)}>This page</Link></>
    : <button onClick={() => setOpen(true)}>Open</button>
}
function Fabric() {
  const [sheet, setSheet] = useState(false)
  const [photo, setPhoto] = useState(false)
  const go = useNavigate()
  const { search } = useLocation()
  useBackToClose(sheet, () => setSheet(false))
  useBackToClose(photo, () => setPhoto(false))
  return <>
    <p>{'Fabric ' + search}</p>
    <button onClick={() => setSheet(true)}>Open sheet</button>
    {sheet && <><p>Sheet</p><button onClick={() => setPhoto(true)}>Enlarge</button>
      <button onClick={() => { setSheet(false); go('/fabric?colour=grey', { replace: true }) }}>Grey</button></>}
    {photo && <><p>Photo</p><button onClick={() => setPhoto(false)}>Close photo</button></>}
  </>
}
const page = () => render(<StrictMode><BrowserRouter><ScrollToTop /><Routes>
  <Route path="/start" element={<><Link to="/product">Product</Link><Link to="/fabric">Fabrics</Link></>} />
  <Route path="/fabric" element={<Fabric />} />
  <Route path="/product" element={<><h1>Piece</h1><Menu /></>} />
  <Route path="/contact" element={<h1>Contact page</h1>} />
</Routes></BrowserRouter></StrictMode>)

beforeEach(() => {
  vi.stubGlobal('scrollTo', () => {})
  window.history.pushState(null, '', '/start')
})
// A step back still on its way would land in the next test.
afterEach(async () => { await settled(); cleanup(); await settled(); vi.unstubAllGlobals() })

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

it('opens the page again from the top when the menu leads to the one on screen', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Product'))
  fireEvent.click(screen.getByText('Open'))
  const scroll = vi.fn()
  vi.stubGlobal('scrollTo', scroll)
  const returned = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
  fireEvent.click(screen.getByText('This page'))
  // Going back to the page puts it where it was, so only what comes after that counts.
  await act(() => returned.then(() => scroll.mockClear()))
  await waitFor(() => expect(scroll).toHaveBeenCalledWith(0, 0))
  expect(window.history.state.overlay).toBeUndefined()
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

// The step taken away is on its way for a moment.
const settled = () => act(() => new Promise(resolve => setTimeout(resolve, 60)))
const forward = () => step(() => window.history.forward())

it('goes forward again to a page opened in the menu', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Product'))
  fireEvent.click(screen.getByText('Open'))
  fireEvent.click(screen.getByText('Contact'))
  await back()
  expect(screen.getByText('Piece')).toBeTruthy()
  await forward()
  expect(await screen.findByText('Contact page')).toBeTruthy()
})

it('closes only the photograph when it was opened from another window', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Fabrics'))
  for (const close of [() => fireEvent.click(screen.getByText('Close photo')), back]) {
    if (!screen.queryByText('Sheet')) fireEvent.click(screen.getByText('Open sheet'))
    fireEvent.click(screen.getByText('Enlarge'))
    await close()
    await waitFor(() => expect(screen.queryByText('Photo')).toBeNull())
    await settled()
    expect(screen.getByText('Sheet')).toBeTruthy()
  }
  await back()
  expect(screen.queryByText('Sheet')).toBeNull()
  expect(screen.getByText('Fabric')).toBeTruthy()
  await back()
  expect(screen.queryByText('Fabric')).toBeNull()
})

it('keeps the fabric chosen in a window, and leaves with one step back', async () => {
  touch(true)
  page()
  fireEvent.click(screen.getByText('Fabrics'))
  fireEvent.click(screen.getByText('Open sheet'))
  fireEvent.click(screen.getByText('Grey'))
  await settled()
  expect(screen.getByText('Fabric ?colour=grey')).toBeTruthy()
  expect(window.location.search).toBe('?colour=grey')
  await back()
  expect(screen.getByText('Fabrics')).toBeTruthy()
})
