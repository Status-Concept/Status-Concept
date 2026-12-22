import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import { getSupabase } from '../lib/supabase'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: true, getSupabase: vi.fn() }))

const user = { id: 'user-1' }
const client = ({ session = Promise.resolve({ data: { session: { user } } }), profile = Promise.resolve({ data: { name: 'Ana', phone: '', role: 'client' } }) } = {}) => ({
  auth: { getSession: () => session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => profile }) }) }),
})

const Status = () => {
  const { loading, user: current, profile } = useAuth()
  return <p>{loading ? 'loading' : `${current?.id || 'signed out'} · ${profile?.name || 'no profile'}`}</p>
}
const show = () => render(<AuthProvider><Status /></AuthProvider>)

beforeEach(() => { getSupabase.mockReset() })
afterEach(cleanup)

it('loads the session and the profile', async () => {
  getSupabase.mockResolvedValue(client())
  show()
  expect(screen.getByText('loading')).toBeTruthy()
  expect(await screen.findByText('user-1 · Ana')).toBeTruthy()
})

it.each([
  ['the service does not load', () => getSupabase.mockRejectedValue(new Error('offline'))],
  ['there is no service', () => getSupabase.mockResolvedValue(null)],
  ['the session request fails', () => getSupabase.mockResolvedValue(client({ session: Promise.reject(new Error('offline')) }))],
  ['the profile request fails', () => getSupabase.mockResolvedValue(client({ profile: Promise.reject(new Error('offline')) }))],
])('stops loading when %s', async (_name, prepare) => {
  prepare()
  show()
  expect(await screen.findByText('signed out · no profile')).toBeTruthy()
})
