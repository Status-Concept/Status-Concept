import { Suspense } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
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
