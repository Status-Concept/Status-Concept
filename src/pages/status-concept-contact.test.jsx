import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import App from '../App'
import { CONTACT, OPENING, SHOWROOMS, callCost } from '../data/showrooms'
import { forgetTyped } from '../utils/typedEnquiry'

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
  forgetTyped()
  vi.restoreAllMocks()
})

async function openForm(path = '/en/contact') {
  const container = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }))
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container })
  return screen.findByRole('form')
}

function fill(form, message = 'A sofa for my terrace') {
  const change = (name, value) => fireEvent.change(form.querySelector(`[name="${name}"]`), { target: { value } })
  change('name', 'Test Visitor')
  change('email', 'visitor@example.com')
  change('message', message)
}

describe('general contact page', () => {
  it.each([['pt', 'Contacto'], ['en', 'Contact']])('shows direct contact, opening hours and a named form in %s', async (lang, title) => {
    const form = await openForm(`/${lang}/contact`)
    const pt = lang === 'pt'
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy()
    const channels = within(screen.getByLabelText(pt ? 'Fale connosco' : 'Get in touch'))
    expect(channels.getByRole('link', { name: /^WhatsApp/ }).href).toContain(CONTACT.whatsapp)
    expect(channels.getByRole('link', { name: CONTACT.phone }).href).toBe(CONTACT.phoneHref)
    expect(channels.getByRole('link', { name: CONTACT.email }).href).toBe(CONTACT.emailHref)
    expect(channels.getByText(callCost(CONTACT.phone, pt))).toBeTruthy()
    expect(channels.getByText(OPENING.sentence[pt ? 1 : 0].slice(0, -1))).toBeTruthy()
    expect(screen.getByRole('form', { name: pt ? 'Diga-nos o que precisa' : 'Tell us what you need' })).toBe(form)
    const visit = within(screen.getByRole('group', { name: pt ? 'Visite-nos:' : 'Visit us:' }))
    for (const { key, name } of SHOWROOMS) {
      const link = visit.getByRole('link', { name })
      expect(link.getAttribute('href')).toBe(`/${lang}/about/#${key}`)
      expect(link.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
    }
    expect(document.querySelector('.contact-visit')).toBeNull()
  })

  it('keeps the visitor profile and location on an enquiry', async () => {
    const form = await openForm('/en/contact?visitor=design')
    fill(form)
    expect(form.querySelector('details').open).toBe(true)
    expect(form.elements.visitor.value).toBe('design')
    fireEvent.change(form.elements.place, { target: { value: 'Lagos' } })
    fireEvent.submit(form)
    expect(form.querySelector('.contact-prepared pre').textContent).toContain('Terrace location: Lagos')
  })

  it('links to the selected showroom from the visit form and keeps the visit details', async () => {
    const form = await openForm('/pt/contact/?visit=1&showroom=almancil')
    const link = screen.getByRole('link', { name: 'Moradas e horários' })
    expect(link.getAttribute('href')).toBe('/pt/about/#almancil')
    expect(form.elements.showroom.value).toBe('almancil')
    fireEvent.change(form.elements.showroom, { target: { value: 'quinta-do-lago' } })
    expect(link.getAttribute('href')).toBe('/pt/about/#quinta-do-lago')
    expect(document.querySelector('.contact-visit')).toBeNull()
    fireEvent.change(form.elements.showroom, { target: { value: '' } })
    expect(link.getAttribute('href')).toBe('/pt/about/')
  })

  it('keeps showroom-specific proposal requests on the contact page', async () => {
    const form = await openForm('/en/contact/?enquiry=1&showroom=almancil&product=Tahiti')
    expect(form.elements.message.value).toContain('Tahiti')
    expect(screen.getByRole('heading', { name: 'Request a proposal' })).toBeTruthy()
    expect(document.querySelector('.contact-visit')).toBeNull()
  })

  it('restores a changed visit after looking up the address without putting personal data in the URL', async () => {
    const router = createMemoryRouter([{ path: '*', element: <App /> }], {
      initialEntries: ['/en/contact/?visit=1&showroom=almancil&product=Tahiti'],
    })
    render(<RouterProvider router={router} />)
    const form = await screen.findByRole('form')
    fill(form, 'Any time after lunch.')
    fireEvent.change(form.elements.showroom, { target: { value: 'quinta-do-lago' } })
    expect(router.state.location.search).toBe('?visit=1&product=Tahiti&showroom=quinta-do-lago')
    fireEvent.click(screen.getByRole('link', { name: 'Locations and hours' }))
    await screen.findByRole('heading', { level: 1, name: 'Showrooms' })
    await act(() => router.navigate(-1))
    const fields = (await screen.findByRole('form')).elements
    expect(fields.showroom.value).toBe('quinta-do-lago')
    expect(fields.message.value).toBe('Any time after lunch.')
  })
})

describe('contact form without the enquiry email', () => {
  it('prepares the confirmed pieces, their links and the separate personal note for a visit', async () => {
    localStorage.setItem('status_concept_favorites', JSON.stringify([
      { id: 'duna', quantity: 2, note: 'pool' }, { id: 'made-up', name: 'Unknown piece' },
    ]))
    try {
      const form = await openForm('/en/contact?terrace=1&visit=1')
      await waitFor(() => expect(form.querySelectorAll('.enquiry-selection li')).toHaveLength(1))
      fill(form, 'Friday morning')
      fireEvent.submit(form)
      await waitFor(() => expect(form.querySelector('.contact-prepared pre')).toBeTruthy())
      const body = form.querySelector('.contact-prepared pre').textContent
      expect(body).toMatch(/visit.*2 × .*Duna.*Note: pool.*\/en\/product\/duna.*Friday morning/is)
      expect(body).not.toContain('Unknown piece')
      expect(new URL(within(form).getByRole('link', { name: 'WhatsApp' }).href).searchParams.get('text')).toBe(body)
    } finally {
      localStorage.removeItem('status_concept_favorites')
    }
  })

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

  it('stops saying that the email is ready once something else is written', async () => {
    const form = await openForm()
    fill(form)
    fireEvent.submit(form)
    await waitFor(() => expect(form.querySelector('.contact-prepared')).not.toBeNull())
    fireEvent.change(form.querySelector('[name="message"]'), { target: { name: 'message', value: 'Two sofas for my terrace' } })
    expect(form.querySelector('.contact-prepared')).toBeNull()
    fireEvent.submit(form)
    await waitFor(() => expect(form.querySelector('.contact-prepared pre').textContent).toContain('Two sofas for my terrace'))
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

it('takes what was written with the list to the enquiry about a piece, and back', async () => {
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: 'duna', name: 'Duna' }]))
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: ['/en/contact?enquiry=1&terrace=1'] })
  render(<RouterProvider router={router} />)
  await screen.findByRole('form')
  const field = () => document.getElementById('enquiry-message')
  fireEvent.change(field(), { target: { value: 'Delivery in May' } })
  await act(() => router.navigate('/en/contact?enquiry=1&product=Zagreb'))
  await waitFor(() => expect(field().value).toBe("I'd like a proposal for: Zagreb.\n\nDelivery in May"))
  fireEvent.change(field(), { target: { value: field().value + ', mornings' } })
  await act(() => router.navigate('/en/contact?enquiry=1&terrace=1'))
  await waitFor(() => expect(field().value).toBe('Delivery in May, mornings'))
  await act(() => router.navigate('/en/contact?enquiry=1&product=Dakkar'))
  await waitFor(() => expect(field().value).toBe("I'd like a proposal for: Dakkar.\n\nDelivery in May, mornings"))
  localStorage.clear()
}, 15000)
