import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import { getSupabase } from '../lib/supabase'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: true, getSupabase: vi.fn() }))

const user = { id: 'user-1' }
const SESSION_KEY = 'sb-test-auth-token'
const client = ({ session = Promise.resolve({ data: { session: { user } } }), profile = Promise.resolve({ data: { name: 'Ana', phone: '', role: 'client' } }) } = {}) => ({
  auth: { getSession: () => session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => profile }) }) }),
})

const Status = () => {
  const { loading, user: current, profile } = useAuth()
  return <p>{loading ? 'loading' : `${current?.id || 'signed out'} · ${profile?.name || 'no profile'}`}</p>
}
const show = () => render(<AuthProvider><Status /></AuthProvider>)

beforeEach(() => { getSupabase.mockReset(); localStorage.setItem(SESSION_KEY, '{}') })
afterEach(() => { cleanup(); localStorage.clear(); window.history.replaceState(null, '', '/') })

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
  ['the profile request fails', () => getSupabase.mockResolvedValue(client({ profile: Promise.reject(new Error('offline')) })), 'user-1 · no profile'],
])('stops loading when %s', async (_name, prepare, shown = 'signed out · no profile') => {
  prepare()
  show()
  expect(await screen.findByText(shown)).toBeTruthy()
})

it('leaves the account library alone while nobody has signed in here', async () => {
  localStorage.clear()
  getSupabase.mockResolvedValue(client())
  show()
  expect(screen.getByText('signed out · no profile')).toBeTruthy()
  expect(getSupabase).not.toHaveBeenCalled()
  // Another tab signs in.
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'statvs-language', newValue: 'pt' })) })
  expect(getSupabase).not.toHaveBeenCalled()
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: SESSION_KEY, newValue: '{}' })) })
  expect(await screen.findByText('user-1 · Ana')).toBeTruthy()
})

it.each(['/pt/login/', '/en/register/', '/registar', '/pt/cliente/perfil/', '/pt/#access_token=a&type=signup'])('asks for the session at %s', async address => {
  localStorage.clear()
  window.history.replaceState(null, '', address)
  getSupabase.mockResolvedValue(client())
  show()
  expect(await screen.findByText('user-1 · Ana')).toBeTruthy()
})

it('asks for the profile once, however often the same person is announced', async () => {
  let announce
  const profile = vi.fn(async () => ({ data: { name: 'Ana', phone: '', role: 'client' } }))
  const seen = new Set()
  const Watch = () => { const { user: current } = useAuth(); if (current) seen.add(current); return <Status /> }
  getSupabase.mockResolvedValue({
    auth: { getSession: async () => ({ data: { session: { user } } }), onAuthStateChange: listener => { announce = listener; return { data: { subscription: { unsubscribe: () => {} } } } } },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: profile }) }) }),
  })
  render(<AuthProvider><Watch /></AuthProvider>)
  await screen.findByText('user-1 · Ana')
  await act(async () => { announce('SIGNED_IN', { user: { ...user } }); announce('TOKEN_REFRESHED', { user: { ...user } }) })
  expect(profile).toHaveBeenCalledTimes(1)
  expect(seen.size).toBe(1)
  await act(async () => announce('SIGNED_IN', { user: { id: 'user-2' } }))
  await waitFor(() => expect(profile).toHaveBeenCalledTimes(2))
  await act(async () => announce('SIGNED_OUT', null))
  expect(screen.getByText('signed out · no profile')).toBeTruthy()
})
