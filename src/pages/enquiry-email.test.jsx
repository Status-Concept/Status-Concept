import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { CONTACT } from '../data/showrooms'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
// The site with the enquiry email switched on (workers/enquiry).
vi.mock('../config/sitePhase', async original => {
  const phase = await original()
  return { ...phase, ROBOT_CHECK_KEY: '', SITE_FEATURES: { ...phase.SITE_FEATURES, enquiryEmail: true } }
})

const fetch = vi.fn()
beforeEach(() => { fetch.mockReset(); vi.stubGlobal('fetch', fetch) })
afterEach(() => { cleanup(); document.body.innerHTML = ''; vi.unstubAllGlobals() })

const accepted = { status: 200, json: async () => ({ ok: true }) }
const refused = { status: 502, json: async () => ({ ok: false }) }

// The translations work on the page's #root.
async function open(path, selector) {
  document.body.innerHTML = '<div id="root"></div>'
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container: document.getElementById('root') })
  return waitFor(() => {
    const found = document.querySelector(selector)
    expect(found).not.toBeNull()
    return found
  })
}
const openForm = path => open(path, '.contact-form-panel form')

function fill(form, values = {}) {
  for (const [name, value] of Object.entries({ name: 'Test Visitor', email: 'visitor@example.com', message: 'A sofa for my terrace', ...values })) {
    fireEvent.change(form.elements[name], { target: { value } })
  }
}

it('sends the enquiry and says that it was sent', async () => {
  fetch.mockResolvedValue(accepted)
  const form = await openForm('/en/contact?product=Berlin+Sofa&interest=Outdoor+Furniture')
  fill(form)
  const button = within(form).getByRole('button', { name: 'Send enquiry' })
  fireEvent.click(button)
  expect(button.disabled).toBe(true)
  fireEvent.submit(form)
  const title = await screen.findByRole('heading', { name: 'Thank you. Your enquiry has been sent.' })
  // The page moves the focus once the title is there, which can be a moment after it was found.
  await waitFor(() => expect(document.activeElement).toBe(title))
  expect(document.activeElement).toBe(title)
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    name: 'Test Visitor', email: 'visitor@example.com', phone: '', interest: 'Outdoor Furniture',
    message: 'A sofa for my terrace', product: 'Berlin Sofa', lang: 'en', leave_empty: '',
    visitor: '', showroom: '', day: '', place: '',
  })
})

it('keeps the enquiry and offers other ways when it cannot be sent', async () => {
  fetch.mockResolvedValueOnce(refused).mockResolvedValueOnce(accepted)
  const form = await openForm('/pt/contact')
  fill(form)
  fireEvent.click(await within(form).findByRole('button', { name: 'Enviar pedido' }))
  const alert = await within(form).findByRole('alert')
  await waitFor(() => expect(alert.textContent).toContain('Não conseguimos enviar o seu pedido agora.'))
  // Beside the button that was pressed, not above the first field.
  expect(form.querySelector('button[type="submit"]').nextElementSibling).toBe(alert)
  const links = [...alert.querySelectorAll('a')].map(link => decodeURIComponent(link.href))
  expect(links[0]).toBe(CONTACT.phoneHref)
  for (const link of links.slice(1)) expect(link).toContain('A sofa for my terrace')
  expect(form.elements.message.value).toBe('A sofa for my terrace')
  fireEvent.click(await within(form).findByRole('button', { name: 'Enviar pedido' }))
  expect(await screen.findByRole('heading', { name: 'Obrigado. O seu pedido foi enviado.' })).toBeTruthy()
  expect(JSON.parse(fetch.mock.calls[1][1].body).lang).toBe('pt')
})

it('sends nothing while a field is missing or the address has a slip in it', async () => {
  const form = await openForm('/en/contact')
  fill(form, { email: 'visitor@example.com,' })
  fireEvent.click(within(form).getByRole('button', { name: 'Send enquiry' }))
  expect(form.querySelector('.rd-field-error').textContent).toMatch(/check the email address/)
  expect(fetch).not.toHaveBeenCalled()
})

it('promises no reply time that nobody has confirmed', async () => {
  const form = await openForm('/en/contact')
  expect(form.textContent).toContain('Your details are only used for this enquiry.')
  expect(form.textContent).not.toMatch(/business day|24 ?h/)
})

it.each([
  ['en', 'sends them to our email inbox', 'keeps a copy for about a week and the subject line, with your name, for about a month', 'does not send anything by itself'],
  ['pt', 'envia-os para a nossa caixa de email', 'guarda uma cópia durante cerca de uma semana e a linha de assunto, com o seu nome, durante cerca de um mês', 'não envia nada sozinho'],
])('says in the privacy policy that the form sends the enquiry (%s)', async (lang, sends, keeps, before) => {
  const text = (await open(`/${lang}/privacy`, '.legal-reading')).textContent
  expect(text).toContain(sends)
  expect(text).toContain(keeps)
  expect(text).not.toContain(before)
})
