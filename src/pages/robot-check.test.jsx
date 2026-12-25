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
beforeEach(() => { fetch.mockReset(); widgets.length = 0; turnstile.remove.mockClear(); vi.stubGlobal('fetch', fetch); vi.stubGlobal('turnstile', turnstile) })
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
  expect(widgets[0]).toMatchObject({ sitekey: 'public-key', action: 'enquiry', language: 'en' })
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

async function openForm(path) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  const form = await waitFor(() => {
    const found = document.querySelector('.contact-form-panel form')
    expect(found).not.toBeNull()
    return found
  })
  for (const [name, value] of Object.entries({ name: 'Test Visitor', email: 'visitor@example.com', message: 'A sofa' })) {
    fireEvent.change(form.elements[name], { target: { value } })
  }
  return form
}

// The script is on the page since the test above, so the check appears at once.
it('waits for the check before it sends, and speaks the language of the page', async () => {
  fetch.mockResolvedValue({ status: 200, json: async () => ({ ok: true }) })
  const form = await openForm('/pt/contact')
  await waitFor(() => expect(widgets).toHaveLength(1))
  expect(widgets[0].language).toBe('pt')
  fireEvent.submit(form)
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('ainda não terminou')
  expect(alert.querySelector('a')).toBeNull()
  expect(fetch).not.toHaveBeenCalled()
  // The check on the page goes on: finishing it is all that is left to do.
  expect(widgets).toHaveLength(1)
  act(() => widgets[0].callback('late-answer'))
  fireEvent.submit(form)
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
  expect(JSON.parse(fetch.mock.calls[0][1].body).robot_check).toBe('late-answer')
})

it('offers the other ways to reach us when the check cannot be made, and tries it again', async () => {
  const form = await openForm('/en/contact')
  await waitFor(() => expect(widgets).toHaveLength(1))
  act(() => { widgets[0]['error-callback']() })
  fireEvent.submit(form)
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('did not load')
  expect(alert.querySelectorAll('a')).toHaveLength(3)
  expect(fetch).not.toHaveBeenCalled()
  await waitFor(() => expect(widgets).toHaveLength(2))
  // The new check has not failed, so the page asks for its answer.
  fireEvent.submit(form)
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('is not finished'))
})

it.each([
  [403, 'could not confirm that you are not a robot'],
  [413, 'too long to send'],
  [429, 'Wait a minute'],
  [503, "couldn't send your enquiry just now"],
])('says what to do after a refusal with status %i', async (status, words) => {
  fetch.mockResolvedValue({ status, json: async () => ({ ok: false }) })
  const form = await openForm('/en/contact')
  await waitFor(() => expect(widgets).toHaveLength(1))
  act(() => widgets[0].callback('answer'))
  fireEvent.submit(form)
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain(words)
  expect(alert.querySelectorAll('a')).toHaveLength(3)
  expect(form.elements.message.value).toBe('A sofa')
})
