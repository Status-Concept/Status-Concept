import { useEffect } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { getSupabase } from './lib/supabase'
import { FavoritesProvider, useFavorites } from './FavoritesContext'

const user = { id: 'u1' }
vi.mock('./context/AuthContext', () => ({ useAuth: () => ({ user, loading: false }) }))
vi.mock('./lib/supabase', () => ({ getSupabase: vi.fn(), isSupabaseConfigured: true }))

const STORAGE_KEY = 'status_concept_favorites'
let rows, refuse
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
    delete: () => ({ eq: () => ({ eq: async (_, id) => { rows = rows.filter(row => row.product_id !== id) } }) }),
    update: change => ({ eq: () => ({ eq: async (_, id) => { rows = rows.map(row => row.product_id === id ? { ...row, ...change } : row) } }) }),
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
  render(<FavoritesProvider><Harness /></FavoritesProvider>)
  await waitFor(() => expect(context.favorites).toHaveLength(count))
}

beforeEach(() => {
  localStorage.clear()
  refuse = false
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
