import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { CONTACT } from '../data/showrooms'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
// Without the enquiry email the form prepares one in the visitor's own program.
vi.mock('../config/sitePhase', async original => {
  const phase = await original()
  return { ...phase, SITE_FEATURES: { ...phase.SITE_FEATURES, enquiryEmail: false } }
})

const writeText = vi.fn()

beforeEach(() => {
  writeText.mockReset()
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  // jsdom cannot open a mailto link and reports it as an error.
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function openForm(path = '/en/contact') {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  await screen.findByRole('group', { name: /Choose a showroom|Escolha um showroom/ })
  return document.querySelector('.contact-form-panel form')
}

function fill(form, message = 'A sofa for my terrace') {
  const change = (name, value) => fireEvent.change(form.querySelector(`[name="${name}"]`), { target: { value } })
  change('name', 'Test Visitor')
  change('email', 'visitor@example.com')
  change('message', message)
}

describe('contact form without the enquiry email', () => {
  it('says the email is ready and keeps what was typed', async () => {
    const form = await openForm()
    fill(form)
    expect(form.querySelector('.contact-prepared')).toBeNull()
    fireEvent.submit(form)
    expect(await screen.findByText('Your email is ready. Press Send in your email app to finish.')).toBeTruthy()
    expect(form.querySelector('[name="name"]').value).toBe('Test Visitor')
    expect(form.querySelector('[name="email"]').value).toBe('visitor@example.com')
    expect(form.querySelector('[name="message"]').value).toBe('A sofa for my terrace')
    expect(within(form).getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toContain(encodeURIComponent('A sofa for my terrace'))
  })

  it('copies the enquiry', async () => {
    writeText.mockResolvedValue()
    const form = await openForm()
    fill(form)
    fireEvent.submit(form)
    fireEvent.click(await screen.findByRole('button', { name: 'Copy enquiry' }))
    expect(await screen.findByText('Enquiry copied. Paste it into your email or message.')).toBeTruthy()
    for (const text of ['Test Visitor', 'visitor@example.com', 'A sofa for my terrace']) expect(writeText.mock.calls[0][0]).toContain(text)
  })

  const long = Array(40).fill('2 × Módulo de cozinha em teca').join('\n')

  it('copies a long enquiry whole and says that it must be pasted', async () => {
    writeText.mockResolvedValue()
    const form = await openForm()
    fill(form, long)
    fireEvent.submit(form)
    expect(await screen.findByText(/too long to open already written/)).toBeTruthy()
    expect(screen.getByText('Enquiry copied. Paste it into your email or message.')).toBeTruthy()
    expect(writeText.mock.calls[0][0]).toContain(long)
    const whatsapp = within(form).getByRole('link', { name: 'WhatsApp' })
    expect(whatsapp.href.length).toBeLessThan(1900)
    fireEvent.click(whatsapp)
    expect(writeText).toHaveBeenCalledTimes(2)
  })

  it('shows the whole long enquiry when it cannot be copied', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const form = await openForm('/pt/contact')
    fill(form, long)
    fireEvent.submit(form)
    expect(await screen.findByText(/demasiado longo para abrir já escrito/)).toBeTruthy()
    expect(screen.getByText('Não foi possível copiar. Selecione e copie o texto abaixo.')).toBeTruthy()
    expect(form.querySelector('.contact-prepared pre').textContent).toContain(long)
  })

  it('leaves the text on the page when it cannot be copied', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const form = await openForm()
    fill(form)
    fireEvent.submit(form)
    fireEvent.click(await screen.findByRole('button', { name: 'Copy enquiry' }))
    expect(await screen.findByText('Could not copy. Select and copy the text below.')).toBeTruthy()
    expect(form.querySelector('.contact-prepared pre').textContent).toContain('A sofa for my terrace')
  })

  it('answers in Portuguese', async () => {
    const form = await openForm('/pt/contact')
    fill(form)
    fireEvent.submit(form)
    expect(await screen.findByText('Preparámos o email. Falta carregar em Enviar na sua aplicação de email.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copiar pedido' })).toBeTruthy()
  })

  it('writes the email in Portuguese on a Portuguese page', async () => {
    const form = await openForm('/pt/contact?interest=Outdoor+Kitchens')
    fill(form)
    fireEvent.submit(form)
    await screen.findByRole('button', { name: 'Copiar pedido' })
    const text = form.querySelector('.contact-prepared pre').textContent
    expect(text).toContain('Nome: Test Visitor')
    expect(text).toContain('Interesse: Cozinhas de exterior')
    expect(text).not.toMatch(/Name:|Phone:|Interest:/)
  })

  it.each([
    ['en', 'Please enter your name.', /check the email address/],
    ['pt', 'Escreva o seu nome.', /Verifique o email/],
  ])('says which fields are missing in %s and moves to the first one', async (lang, name, email) => {
    const form = await openForm(`/${lang}/contact`)
    const button = form.querySelector('button[type="submit"]')
    expect(button.disabled).toBe(false)
    expect(form.querySelector('.rd-field-error')).toBeNull()
    fireEvent.change(form.elements.email, { target: { value: 'visitor' } })
    fireEvent.click(button)
    expect(document.activeElement).toBe(form.elements.name)
    expect(document.getElementById(form.elements.name.getAttribute('aria-describedby')).textContent).toBe(name)
    expect(document.getElementById(form.elements.email.getAttribute('aria-describedby')).textContent).toMatch(email)
    expect(form.elements.message.getAttribute('aria-invalid')).toBe('true')
    fireEvent.change(form.elements.name, { target: { value: 'Test Visitor' } })
    expect(form.elements.name.hasAttribute('aria-invalid')).toBe(false)
    expect(form.querySelector('.contact-prepared')).toBeNull()
  })

  it('prepares nothing without a message', async () => {
    const form = await openForm()
    fill(form, '')
    fireEvent.submit(form)
    expect(form.querySelector('.contact-prepared')).toBeNull()
  })
})

it('shows the same mobile number that WhatsApp uses', () => {
  expect(CONTACT.mobile.replace(/\D/g, '')).toBe(CONTACT.whatsapp)
})
