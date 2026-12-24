import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import PageErrorBoundary from './PageErrorBoundary'
import { reloadOnce } from '../utils/reloadOnce'

const Broken = () => { throw new Error('missing file') }

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); window.history.replaceState(null, '', '/') })

it.each([
  ['/en/contact', 'This page could not be loaded.', 'Reload the page', 'Go to the home page', '/en/'],
  ['/pt/contact', 'Não foi possível carregar esta página.', 'Recarregar a página', 'Ir para a página inicial', '/pt/'],
])('explains the failure at %s', (path, message, reload, home, href) => {
  window.history.replaceState(null, '', path)
  render(<PageErrorBoundary><Broken /></PageErrorBoundary>)
  expect(screen.getByRole('alert').textContent).toBe(message)
  expect(screen.getByRole('button', { name: reload })).toBeTruthy()
  expect(screen.getByRole('link', { name: home }).getAttribute('href')).toBe(href)
})

it('recovers when the visitor goes to another page', () => {
  const { rerender } = render(<PageErrorBoundary resetKey="/a"><Broken /></PageErrorBoundary>)
  expect(screen.getByRole('alert')).toBeTruthy()
  rerender(<PageErrorBoundary resetKey="/b"><p>Another page</p></PageErrorBoundary>)
  expect(screen.getByText('Another page')).toBeTruthy()
})

it('shows its own notice when only an extra such as the search fails', () => {
  const { container } = render(<PageErrorBoundary fallback={<p>No search</p>}><Broken /></PageErrorBoundary>)
  expect(container.innerHTML).toBe('<p>No search</p>')
})

// Keep this one last: a page that is reloading never comes back.
it('does not announce a failure while the page reloads by itself', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }
  expect(reloadOnce({ storage, reload: () => {} })).toBe(true)
  const { container } = render(<PageErrorBoundary><Broken /></PageErrorBoundary>)
  expect(container.textContent).toBe('')
})
