import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
// Keep the real router and components; Vite's first transform is not a user action.
import './status-concept-product-detail'
import './status-concept-contact'

vi.mock('../config/sitePhase', async original => ({ ...await original(), DEVELOPMENT_SCREEN: false }))

beforeEach(() => { localStorage.clear(); sessionStorage.setItem('statvs-development-access', 'granted') })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

async function open(path, selector = 'main') {
  document.body.innerHTML = '<div id="root"></div>'
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container: document.getElementById('root') })
  return waitFor(() => {
    const found = document.querySelector(selector)
    expect(found).not.toBeNull()
    return found
  })
}
const FORM = '.contact-form-panel form'
const visitLinks = () => [...document.querySelectorAll('main a[href*="visit=1"]')]
const follow = async link => {
  fireEvent.click(link)
  return waitFor(() => {
    const form = document.querySelector(FORM)
    expect(form).not.toBeNull()
    return form
  })
}

it('opens a request to visit from a product, with the piece already written', async () => {
  await open('/pt/product/duna/', '.statvs-product-actions')
  const form = await follow(screen.getByRole('link', { name: 'Visitar um showroom' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Visitar um showroom')
  await waitFor(() => expect(form.elements.message.value).toContain('Duna'))
  expect(form.elements.message.value).toMatch(/visitar/i)
  expect(form.elements.showroom.value).toBe('')
  expect([...form.elements.showroom.options].map(option => option.value)).toEqual(['', 'quinta-do-lago', 'almancil'])
  expect(form.elements.day.type).toBe('date')
  // The addresses stay one step away.
  expect(screen.getByRole('link', { name: 'Moradas e horários' }).getAttribute('href')).toBe('/pt/about/')
})

it('takes the saved list to the visit', async () => {
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: 'duna', name: 'Duna', route: '/product/duna', quantity: 2, note: 'para o canto da piscina' }]))
  await open('/pt/favorites', '.terrace-layout')
  const form = await follow(visitLinks()[0])
  const summary = () => form.querySelector('.enquiry-selection ul')?.textContent
  await waitFor(() => expect(summary()).toContain('Nota: para o canto da piscina'))
  expect(summary()).toContain('2 × ')
  expect(summary()).not.toContain('/pt/product/duna')
  expect(form.elements.message.value).toBe('')
})

it('names the showroom that was chosen on the Showrooms page', async () => {
  await open('/en/about', '.statvs-showroom-grid')
  const links = visitLinks()
  expect(links).toHaveLength(2)
  const form = await follow(links[1])
  expect(form.elements.showroom.value).toBe('almancil')
  expect(form.elements.message.value).toMatch(/visit/i)
})

it('lets architects and hotels start the form with who they are', async () => {
  await open('/pt/about', '.statvs-showroom-since')
  expect([...document.querySelectorAll('.statvs-showroom-since a')].map(link => new URL(link.href).searchParams.get('visitor'))).toEqual(['design', 'hospitality'])
  const form = await follow(document.querySelector('.statvs-showroom-since a'))
  expect(form.elements.visitor.value).toBe('design')
  expect(form.elements.visitor.required).toBe(false)
})

it('keeps bookmarks of the former contact section working alongside the new footer links', async () => {
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  try {
    const showroom = await open('/en/contact?showroom=almancil', 'article#almancil')
    expect(document.querySelector('footer a[href="/en/about/#almancil"]')).toBeTruthy()
    await waitFor(() => expect(scroll.mock.contexts).toContain(showroom))
    expect(document.activeElement).toBe(showroom)
  } finally {
    delete Element.prototype.scrollIntoView
  }
})

it('links to the pieces by the photograph and the visit form by the showrooms', async () => {
  await open('/en/', '.home-hero')
  const copy = document.querySelector('.home-hero-copy')
  expect(within(copy).getByRole('link', { name: 'View Antalya' }).getAttribute('href')).toBe('/en/product/antalya-daybed/')
  fireEvent.click(screen.getByRole('button', { name: 'Next photo' }))
  expect(within(copy).getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(['/en/products/', '/en/product/miami-lounge-set/', '/en/product/lisbon-dining-table/'])
  expect([...document.querySelectorAll('.scene-title')].map(link => link.textContent.trim())).toEqual(['View Miami', 'View Lisbon'])
  expect(document.querySelector('.showroom-pair .terrace-visit').getAttribute('href')).toBe('/en/contact/?visit=1')
  expect([...document.querySelectorAll('#home-categories .home-category')].map(link => link.getAttribute('href')))
    .toEqual(['lounge', 'dining', 'sun-loungers', 'coffee-side-tables', 'shade', 'outdoor-kitchens'].map(slug => `/en/products/${slug}/`))
  expect(document.querySelector('.showroom-pair .home-since').textContent).toBe('In Algarve since 2013 with two showrooms')
})

it('shares the address of a product', async () => {
  const writeText = vi.fn().mockResolvedValue()
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }))
  await open('/pt/product/duna/', '.terrace-save')
  fireEvent.click(screen.getByRole('button', { name: 'Partilhar' }))
  expect(await screen.findByText('Endereço copiado')).toBeTruthy()
  // With the choices the visitor made on the page.
  expect(writeText.mock.calls[0][0]).toMatch(/^https:\/\/statusconcept\.site\/pt\/product\/duna\/\?frame=\w+$/)
})

it('opens every tab of a product on paper, each with its name', async () => {
  await open('/en/product/glatz-alu-twist/', '.rd-tabs')
  const panels = [...document.querySelectorAll('.rd-tab-panel')]
  const buttons = [...document.querySelectorAll('.rd-tab-btn')]
  expect(panels.length).toBe(buttons.length)
  expect(panels.length).toBeGreaterThan(1)
  expect(panels.filter(panel => !panel.hidden)).toHaveLength(1)
  panels.forEach((panel, index) => {
    expect(panel.querySelector('.only-on-paper').textContent).toBe(buttons[index].textContent)
    expect(buttons[index].getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.textContent.length).toBeGreaterThan(buttons[index].textContent.length)
  })
  fireEvent.click(buttons[1])
  expect(panels.map(panel => panel.hidden)).toEqual(panels.map((_, index) => index !== 1))
})

it('gives a list to take to the terrace, ending with the visit', async () => {
  await open('/pt/projects', '.terrace-checklist')
  const list = document.querySelector('.terrace-checklist')
  const lines = within(list).getAllByRole('checkbox')
  expect(lines.length).toBeGreaterThanOrEqual(6)
  expect(lines.length).toBeLessThanOrEqual(8)
  expect(within(list).getByRole('button', { name: 'Imprimir ou guardar em PDF' })).toBeTruthy()
  expect(within(list).getByRole('link').getAttribute('href')).toBe('/pt/contact/?visit=1')
  cleanup()
  await open('/pt/after-care', '.terrace-guide')
  expect(document.querySelector('.terrace-checklist')).toBeNull()
})

it('keeps a short note with a saved piece, in this browser alone', async () => {
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: 'duna', name: 'Duna', route: '/product/duna' }]))
  await open('/en/favorites', '.terrace-layout')
  fireEvent.click(screen.getByRole('button', { name: 'Add note: Duna Lounge Set' }))
  const note = screen.getByRole('textbox', { name: 'Note (optional): Duna Lounge Set' })
  const saved = () => JSON.parse(localStorage.getItem('status_concept_favorites'))[0]
  fireEvent.change(note, { target: { value: 'for the pool corner' } })
  await waitFor(() => expect(saved().note).toBe('for the pool corner'))
  expect(decodeURIComponent(screen.getByRole('link', { name: /WhatsApp/ }).href)).toContain('Note: for the pool corner')
  fireEvent.change(note, { target: { value: ' ' } })
  await waitFor(() => expect(saved().note).toBeUndefined())
  expect(decodeURIComponent(screen.getByRole('link', { name: /WhatsApp/ }).href)).not.toContain('Note:')
})
