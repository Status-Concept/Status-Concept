import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { getSupabase } from '../lib/supabase'

// The site with customer accounts switched on.
vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: true, getSupabase: vi.fn() }))
vi.mock('../config/sitePhase', async original => {
  const phase = await original()
  return { ...phase, SITE_FEATURES: { ...phase.SITE_FEATURES, accounts: true } }
})

const user = { id: 'u1', email: 'ana@example.com' }
let session, announce
const auth = {
  getSession: async () => ({ data: { session } }),
  onAuthStateChange: listener => { announce = listener; return { data: { subscription: { unsubscribe: () => {} } } } },
  signInWithPassword: vi.fn(), resetPasswordForEmail: vi.fn(), updateUser: vi.fn(),
}
const rows = { order: async () => ({ data: [], error: null }), maybeSingle: async () => ({ data: { id: 'u1', name: 'Ana', phone: '', role: 'client' } }) }
beforeEach(() => {
  session = null
  for (const method of ['signInWithPassword', 'resetPasswordForEmail', 'updateUser']) auth[method].mockReset().mockResolvedValue({ data: {}, error: null })
  getSupabase.mockResolvedValue({ auth, from: () => ({ select: () => ({ eq: () => rows }) }) })
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => { cleanup(); document.body.innerHTML = '' })

const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container: document.getElementById('root') })
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

it('opens the client area of a signed-in visitor, in their language', async () => {
  session = { user }
  open('/pt/cliente/favoritos')
  expect(await screen.findByRole('heading', { name: 'Os seus favoritos' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Perfil' }).getAttribute('href')).toBe('/pt/cliente/perfil/')
  expect(document.querySelector('main').textContent).not.toMatch(/\b(tua|teus|tens|nao|sessao)\b/)
})

it('asks a visitor without a session to sign in, and says in plain words what went wrong', async () => {
  auth.signInWithPassword.mockResolvedValue({ data: {}, error: Object.assign(new Error('Invalid login credentials'), { code: 'invalid_credentials' }) })
  open('/pt/cliente')
  expect(await screen.findByRole('heading', { name: 'Entrar na conta' })).toBeTruthy()
  type('Email', 'ana@example.com')
  type('Palavra-passe', 'wrong-one')
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  expect((await screen.findByRole('alert')).textContent).toContain('O email ou a palavra-passe não estão certos.')
})

it('sends a link to reset the password and then takes the new one', async () => {
  open('/en/login')
  fireEvent.click(await screen.findByRole('link', { name: 'Forgot your password?' }))
  await screen.findByRole('heading', { name: 'Reset your password' })
  type('Email', 'ana@example.com')
  fireEvent.click(screen.getByRole('button', { name: 'Send the link' }))
  expect((await screen.findByText(/If there is an account with that email/))).toBeTruthy()
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@example.com', { redirectTo: window.location.origin + '/en/reset-password/' })

  cleanup()
  document.body.innerHTML = '<div id="root"></div>'
  open('/en/reset-password')
  await screen.findByRole('heading', { name: 'Reset your password' })
  act(() => announce('PASSWORD_RECOVERY', { user }))
  await screen.findByRole('heading', { name: 'Choose a new password' })
  type('New password', 'a-long-password')
  type('Confirm password', 'a-long-password')
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(auth.updateUser).toHaveBeenCalledWith({ password: 'a-long-password' }))
  expect(await screen.findByRole('heading', { name: 'Hello, Ana' })).toBeTruthy()
})

it('links the privacy policy from the sign-up page, and the policy speaks of accounts', async () => {
  open('/pt/register')
  fireEvent.click(await screen.findByRole('link', { name: 'Política de privacidade' }))
  expect(await screen.findByRole('heading', { name: 'Se criar uma conta' })).toBeTruthy()
})
