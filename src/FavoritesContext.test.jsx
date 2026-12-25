import { useEffect } from 'react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, act, cleanup } from '@testing-library/react'

// Mock auth so the test can flip the user from logged-in to logged-out.
let mockUser = { id: 'u1' }
vi.mock('./context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, loading: false }),
}))
// No backend in the test — keep the guest path.
vi.mock('./lib/supabase', () => ({
  getSupabase: () => Promise.resolve(null),
  isSupabaseConfigured: false,
}))

import { FavoritesProvider, useFavorites } from './FavoritesContext'
import { ToastProvider } from './context/ToastContext'

const STORAGE_KEY = 'status_concept_favorites'
const DETAILS_KEY = 'status_concept_favorite_details'

function Harness() {
  const { favorites } = useFavorites()
  return <div data-testid="count">{favorites.length}</div>
}

beforeEach(() => {
  localStorage.clear()
  mockUser = { id: 'u1' }
})
afterEach(cleanup)

describe('FavoritesContext logout wipe', () => {
  it('clears favorites storage and state when the user logs out', async () => {
    // Seed as if an account had favorites cached in storage.
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'p1' }, { id: 'p2' }]))
    localStorage.setItem(DETAILS_KEY, JSON.stringify({ p1: { id: 'p1' } }))

    const { rerender } = render(
      <FavoritesProvider><Harness /></FavoritesProvider>,
    )

    // Log out: flip the mocked user to null and re-render.
    await act(async () => {
      mockUser = null
      rerender(<FavoritesProvider><Harness /></FavoritesProvider>)
    })

    // No account favorites data survives: the ID list is gone and the details
    // cache holds no entries (null or an empty object both satisfy "no data").
    const ids = localStorage.getItem(STORAGE_KEY)
    expect(ids === null || JSON.parse(ids).length === 0).toBe(true)
    const details = localStorage.getItem(DETAILS_KEY)
    expect(details === null || Object.keys(JSON.parse(details)).length === 0).toBe(true)
  })

  it('does not wipe an anonymous visitor on first mount', async () => {
    mockUser = null
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'guest1' }]))

    await act(async () => {
      render(<FavoritesProvider><Harness /></FavoritesProvider>)
    })

    // Guest favorites survive the initial mount (no logout transition).
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1)
  })
})

describe('FavoritesContext in two tabs', () => {
  let context
  const Probe = () => {
    const value = useFavorites()
    useEffect(() => { context = value }, [value])
    return null
  }
  const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY)).map(item => item.id)
  const ids = () => context.favorites.map(item => item.id)
  // What another tab does: it writes, and this tab may or may not hear about it.
  const otherTab = (list) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  const announce = (key = STORAGE_KEY) => act(async () => { window.dispatchEvent(new StorageEvent('storage', { key })) })

  beforeEach(async () => {
    mockUser = null
    await act(async () => { render(<FavoritesProvider><Probe /></FavoritesProvider>) })
  })

  it('shows what another tab saved and removed', async () => {
    otherTab([{ id: 'a' }, { id: 'b' }])
    await announce()
    expect(ids()).toEqual(['a', 'b'])
    otherTab([{ id: 'b' }])
    await announce()
    expect(ids()).toEqual(['b'])
    localStorage.clear()
    await announce(null)
    expect(ids()).toEqual([])
  })

  it('adds to the stored list even when the message has not arrived', async () => {
    otherTab([{ id: 'manila' }])
    await act(async () => { await context.toggleFavorite({ id: 'duna' }) })
    expect(stored()).toEqual(['manila', 'duna'])
    expect(ids()).toEqual(['manila', 'duna'])
  })

  it('saves a piece the other tab already saved, instead of removing it', async () => {
    otherTab([{ id: 'manila' }])
    await act(async () => { await context.toggleFavorite({ id: 'manila' }) })
    expect(stored()).toEqual(['manila'])
  })

  it('changes a quantity and removes a piece without losing the others', async () => {
    await act(async () => { await context.toggleFavorite({ id: 'duna' }) })
    otherTab([{ id: 'duna' }, { id: 'manila' }])
    await act(async () => { context.setQuantity('duna', 3) })
    expect(stored()).toEqual(['duna', 'manila'])
    expect(context.favorites[0].quantity).toBe(3)
    otherTab([{ id: 'duna' }, { id: 'manila' }, { id: 'reno' }])
    await act(async () => { await context.removeFavorite('duna') })
    expect(stored()).toEqual(['manila', 'reno'])
  })
})

describe('A browser with no room to store the list', () => {
  it('keeps every piece in the page and says once that it will not last', async () => {
    mockUser = null
    const read = vi.fn()
    function Reader() { read(useFavorites()); return null }
    const list = () => read.mock.lastCall[0]
    const { getByRole, queryByRole } = render(<ToastProvider><FavoritesProvider><Reader /></FavoritesProvider></ToastProvider>)
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    try {
      for (const id of ['duna', 'manila', 'reno']) await act(async () => { await list().toggleFavorite({ id }) })
      expect(list().favorites.map(({ id }) => id)).toEqual(['duna', 'manila', 'reno'])
      await act(async () => { list().setQuantity('duna', 3) })
      await act(async () => { await list().removeFavorite('manila') })
      expect(list().favorites.map(({ id, quantity }) => [id, quantity])).toEqual([['duna', 3], ['reno', undefined]])
      expect(getByRole('alert').textContent).toContain('Your browser has no room to keep your list')
      act(() => getByRole('button').click())
      await act(async () => { await list().toggleFavorite({ id: 'bali' }) })
      expect(queryByRole('alert')).toBeNull()
    } finally { full.mockRestore() }
    // There is room again: the whole list is stored.
    await act(async () => { await list().toggleFavorite({ id: 'oxford' }) })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).map(({ id }) => id)).toEqual(['duna', 'reno', 'bali', 'oxford'])
  })
})
