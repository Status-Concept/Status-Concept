import { Suspense } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import PageErrorBoundary from '../components/PageErrorBoundary'
import { lazyPage } from './lazyPage'
import { reloadOnce } from './reloadOnce'

vi.mock('./reloadOnce', () => ({ reloadOnce: vi.fn(), isReloading: () => false }))
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

const open = load => {
  const Page = lazyPage(load)
  render(<PageErrorBoundary><Suspense fallback={<p>Loading</p>}><Page /></Suspense></PageErrorBoundary>)
}

it('opens the page', async () => {
  open(async () => ({ default: () => <p>The page</p> }))
  expect(await screen.findByText('The page')).toBeTruthy()
  expect(reloadOnce).not.toHaveBeenCalled()
})

it('reloads when the file of a page is gone, and says so when a reload does not help', async () => {
  reloadOnce.mockReturnValueOnce(true).mockReturnValueOnce(false)
  const gone = () => Promise.reject(new Error('Failed to fetch dynamically imported module'))
  open(gone)
  await vi.waitFor(() => expect(reloadOnce).toHaveBeenCalledTimes(1))
  expect(screen.getByText('Loading')).toBeTruthy()
  cleanup()
  open(gone)
  expect(await screen.findByRole('alert')).toBeTruthy()
})

it('asks again for a page that failed, once the visitor comes back to it', async () => {
  let online = false
  const Page = lazyPage(async () => {
    if (!online) throw new Error('Failed to fetch dynamically imported module')
    return { default: () => <p>The page</p> }
  })
  function Site() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    return <><button onClick={() => navigate(pathname === '/' ? '/page' : '/')}>Go</button>
      <PageErrorBoundary resetKey={pathname}><Suspense fallback={<p>Loading</p>}>
        <Routes><Route path="/" element={<p>Home</p>} /><Route path="/page" element={<Page />} /></Routes>
      </Suspense></PageErrorBoundary></>
  }
  render(<MemoryRouter><Site /></MemoryRouter>)
  fireEvent.click(screen.getByText('Go'))
  expect(await screen.findByRole('alert')).toBeTruthy()
  fireEvent.click(screen.getByText('Go'))
  expect(await screen.findByText('Home')).toBeTruthy()
  online = true
  fireEvent.click(screen.getByText('Go'))
  expect(await screen.findByText('The page')).toBeTruthy()
})
