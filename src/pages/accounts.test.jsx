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
  signInWithPassword: vi.fn(), resetPasswordForEmail: vi.fn(), updateUser: vi.fn(), signUp: vi.fn(), resend: vi.fn(),
}
let saved, profile
const rows = { order: async () => ({ data: saved, error: null }), maybeSingle: async () => ({ data: profile }) }
beforeEach(() => {
  session = null
  saved = []
  profile = { id: 'u1', name: 'Ana', phone: '', role: 'client' }
  localStorage.clear()
  for (const method of ['signInWithPassword', 'resetPasswordForEmail', 'updateUser', 'signUp', 'resend']) auth[method].mockReset().mockResolvedValue({ data: {}, error: null })
  getSupabase.mockResolvedValue({ auth, from: () => ({ select: () => ({ eq: () => rows }) }) })
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => { cleanup(); document.body.innerHTML = ''; window.history.replaceState(null, '', '/') })

const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container: document.getElementById('root') })
// A visitor who signed in on an earlier visit.
const signIn = () => { session = { user }; localStorage.setItem('sb-test-auth-token', '{}') }
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

it('opens the client area of a signed-in visitor, in their language', async () => {
  signIn()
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
  window.history.replaceState(null, '', '/en/reset-password/#access_token=a&type=recovery')
  open('/en/reset-password')
  await screen.findByRole('heading', { name: 'Reset your password' })
  await waitFor(() => expect(announce).toBeTruthy())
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

it('shows a piece saved with a fabric by its name, on its own page, with nothing but what the account keeps', async () => {
  signIn()
  const address = '/product/berlin-modular-sofa?view=1&fabric=3756'
  saved = [{ product_id: address, quantity: 2, created_at: '2026-12-20' }, { product_id: 'seville', quantity: 1, created_at: '2026-12-19' }]
  open('/pt/cliente/favoritos')
  const link = await screen.findByRole('link', { name: /Berlin/ })
  expect(link.getAttribute('href')).toBe('/pt/product/berlin-modular-sofa/?view=1&fabric=3756')
  const cards = [...document.querySelectorAll('.account-favorite-card')]
  expect(cards.map(card => card.querySelector('h3').textContent).join()).not.toMatch(/product|seville$/)
  for (const card of cards) expect(card.querySelector('img').getAttribute('src')).toContain('/product-images/')
  expect(cards[0].textContent).toContain('Tecido')
})

it('keeps what is being typed in the profile when the visitor comes back to the tab', async () => {
  signIn()
  open('/en/cliente/perfil')
  const phone = await screen.findByLabelText(/Phone/)
  await waitFor(() => expect(screen.getByLabelText(/Name/).value).toBe('Ana'))
  fireEvent.change(phone, { target: { value: '+351 900 000 000' } })
  profile = { ...profile }
  await act(async () => announce('SIGNED_IN', { user: { ...user } }))
  expect(phone.value).toBe('+351 900 000 000')
})

it('says the same after a sign-up whether or not the address already has an account', async () => {
  open('/en/register')
  await screen.findByRole('heading', { name: 'Create your client account' })
  type('Name', 'Ana'); type('Email', 'ana@example.com'); type('Password', 'a-long-password'); type('Confirm password', 'a-long-password')
  fireEvent.click(document.querySelector('.auth-submit'))
  expect((await screen.findByText(/If this email is new/)).textContent).toContain('sign in or reset your password')
  expect(auth.signUp.mock.calls[0][0].options.emailRedirectTo).toBe(window.location.origin + '/en/cliente/')
})

it.each([
  ['pt', 'Esta ligação já foi usada ou perdeu a validade.'],
  ['en', 'This link has already been used or has expired.'],
])('explains a password link that no longer works (%s)', async (lang, words) => {
  window.history.replaceState(null, '', `/${lang}/reset-password/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid`)
  open(`/${lang}/reset-password`)
  expect((await screen.findByRole('status')).textContent).toContain(words)
  expect(screen.getByLabelText('Email')).toBeTruthy()
})

it.each([
  ['pt', 'Esta ligação já foi usada ou perdeu a validade.', 'Enviar outra ligação de confirmação', 'Se esta conta estiver por confirmar'],
  ['en', 'This link has already been used or has expired.', 'Send another confirmation link', 'If this account is waiting to be confirmed'],
])('explains a confirmation link that no longer works and sends another (%s)', async (lang, words, button, sent) => {
  open(`/${lang}/cliente#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid`)
  expect((await screen.findByText(new RegExp(words))).closest('.auth-card')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: button }))
  expect(auth.resend).not.toHaveBeenCalled()
  fireEvent.change(document.querySelector('input[type="email"]'), { target: { value: 'ana@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: button }))
  expect(await screen.findByText(new RegExp(sent))).toBeTruthy()
  expect(auth.resend).toHaveBeenCalledWith({ type: 'signup', email: 'ana@example.com', options: { emailRedirectTo: `${window.location.origin}/${lang}/cliente/` } })
})

it('offers another confirmation link to whoever has not confirmed the account', async () => {
  auth.signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'email_not_confirmed' } })
  open('/en/login')
  await screen.findByRole('heading', { name: 'Sign in to your account' })
  expect(screen.queryByRole('button', { name: 'Send another confirmation link' })).toBeNull()
  type('Email', 'ana@example.com'); type('Password', 'a-long-password')
  fireEvent.click(document.querySelector('.auth-submit'))
  expect(await screen.findByRole('button', { name: 'Send another confirmation link' })).toBeTruthy()
})

it('lists what keeps the visitor signed in on the cookies page', async () => {
  open('/pt/cookies')
  expect(await screen.findByText(/sb-…-auth-token \(mantém a sua sessão iniciada/)).toBeTruthy()
})
