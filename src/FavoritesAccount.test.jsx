import { useEffect } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { getSupabase } from './lib/supabase'
import { FavoritesProvider, useFavorites } from './FavoritesContext'
import { ToastContext } from './context/ToastContext'

const user = { id: 'u1' }
const showToast = vi.fn()
vi.mock('./context/AuthContext', () => ({ useAuth: () => ({ user, loading: false }) }))
vi.mock('./lib/supabase', () => ({ getSupabase: vi.fn(), isSupabaseConfigured: true }))

const STORAGE_KEY = 'status_concept_favorites'
let rows, refuse
const answer = async change => {
  if (refuse === 'offline') throw new TypeError('Failed to fetch')
  if (refuse) return { error: new Error('refused') }
  change()
  return { error: null }
}
// The part of the database client that the favourites use, over a list in memory.
const database = {
  from: () => ({
    upsert: async (added, { ignoreDuplicates }) => {
      if (refuse) return { error: new Error('offline') }
      expect(ignoreDuplicates).toBe(true)
      for (const row of [added].flat()) {
        if (!rows.some(kept => kept.product_id === row.product_id)) rows.push({ quantity: 1, created_at: '2026-12-23', ...row })
      }
      return { error: null }
    },
    select: () => ({ eq: () => ({ order: async () => ({ data: rows.map(row => ({ ...row })), error: null }) }) }),
    // The whole list, or one piece of it.
    delete: () => ({ eq: () => ({
      eq: async (_, id) => answer(() => { rows = rows.filter(row => row.product_id !== id) }),
      then: (...done) => answer(() => { rows = [] }).then(...done),
    }) }),
    update: change => ({ eq: () => ({ eq: async (_, id) => answer(() => { rows = rows.map(row => row.product_id === id ? { ...row, ...change } : row) }) }) }),
  }),
}

let context
const Harness = () => {
  const value = useFavorites()
  useEffect(() => { context = value })
  return null
}
const visit = async count => {
  cleanup()
  render(<ToastContext.Provider value={{ showToast }}><FavoritesProvider><Harness /></FavoritesProvider></ToastContext.Provider>)
  await waitFor(() => expect(context.favorites).toHaveLength(count))
}

beforeEach(() => {
  localStorage.clear()
  refuse = false
  showToast.mockReset()
  rows = [{ product_id: 'seville', quantity: 4, created_at: '2026-12-20' }]
  getSupabase.mockResolvedValue(database)
})
afterEach(cleanup)

it('adds the list of the browser to the account once, so a removed piece stays removed', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'duna', name: 'Duna', quantity: 3 }, { id: 'seville' }]))
  await visit(2)
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  expect(Object.fromEntries(rows.map(row => [row.product_id, row.quantity]))).toEqual({ seville: 4, duna: 3 })
  await act(() => context.removeFavorite('duna'))
  await visit(1)
  expect(context.favorites[0].id).toBe('seville')
})

it('keeps the quantity in the account', async () => {
  await visit(1)
  await act(() => context.setQuantity('seville', 6))
  await visit(1)
  await waitFor(() => expect(context.favorites[0].quantity).toBe(6))
})

it('keeps the list of the browser when the account does not accept it', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'duna' }]))
  refuse = true
  await visit(1)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1)
})

it.each([
  ['removes a piece', () => context.removeFavorite('duna')],
  ['takes the heart off', () => context.toggleFavorite({ id: 'duna' })],
  ['changes a quantity', () => context.setQuantity('duna', 9)],
  ['clears the list', () => context.clearFavorites()],
  ['saves a piece', () => context.toggleFavorite({ id: 'bali' })],
])('puts the list back and says so when the account refuses: %s', async (_name, change) => {
  rows = ['seville', 'duna', 'berlin'].map(id => ({ product_id: id, quantity: 2, created_at: '2026-12-20' }))
  await visit(3)
  const shown = () => context.favorites.map(({ id, quantity }) => `${id} ${quantity}`)
  for (const reason of ['refused', 'offline']) {
    refuse = reason
    showToast.mockReset()
    await act(change)
    expect(shown(), reason).toEqual(['seville 2', 'duna 2', 'berlin 2'])
    expect(showToast).toHaveBeenCalledTimes(1)
    expect(showToast.mock.calls[0][0]).toContain('could not save that change')
  }
})
