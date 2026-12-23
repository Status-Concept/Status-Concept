import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
// The site with the enquiry email and its check against robots switched on (workers/enquiry).
vi.mock('../config/sitePhase', async original => {
  const phase = await original()
  return { ...phase, ROBOT_CHECK_KEY: 'public-key', SITE_FEATURES: { ...phase.SITE_FEATURES, enquiryEmail: true } }
})

const fetch = vi.fn()
const widgets = []
const turnstile = { render: vi.fn((box, options) => widgets.push(options)), remove: vi.fn() }
beforeEach(() => { vi.stubGlobal('fetch', fetch); vi.stubGlobal('turnstile', turnstile) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('sends the answer of the check with the enquiry, and asks again after each attempt', async () => {
  fetch.mockResolvedValue({ status: 502, json: async () => ({ ok: false }) })
  render(<MemoryRouter initialEntries={['/en/contact']}><App /></MemoryRouter>)
  const form = await waitFor(() => {
    const found = document.querySelector('.contact-form-panel form')
    expect(found).not.toBeNull()
    return found
  })
  // The page adds the script after the form is on screen.
  const script = await waitFor(() => {
    const found = document.head.querySelector('script[src^="https://challenges.cloudflare.com/"]')
    expect(found).not.toBeNull()
    return found
  })
  await act(async () => script.onload())
  await waitFor(() => expect(widgets).toHaveLength(1))
  expect(widgets[0]).toMatchObject({ sitekey: 'public-key', action: 'enquiry' })
  act(() => widgets[0].callback('first-answer'))

  for (const [name, value] of Object.entries({ name: 'Test Visitor', email: 'visitor@example.com', message: 'A sofa' })) {
    fireEvent.change(form.elements[name], { target: { value } })
  }
  fireEvent.submit(form)
  await screen.findByRole('alert')
  expect(JSON.parse(fetch.mock.calls[0][1].body).robot_check).toBe('first-answer')
  await waitFor(() => expect(widgets).toHaveLength(2))
  expect(turnstile.remove).toHaveBeenCalledTimes(1)
})
