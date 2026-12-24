import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { SHOWROOM_FACTS } from '../data/showroomFacts'

// What the pages do once the showroom has answered. While it has not, the other tests cover the pages as they are.
vi.mock('../data/showroomFacts', async original => {
  const facts = await original()
  return { ...facts, SHOWROOM_FACTS: { ...facts.SHOWROOM_FACTS,
    reply: { time: ['We answer in X.', 'Respondemos em X.'], languages: ['We speak Y.', 'Falamos Y.'] },
    delivery: { area: ['We deliver to Z.', 'Entregamos em Z.'] },
    care: { teak: { en: ['Teak line.'], pt: ['Linha da teca.'] } } } }
})
vi.mock('../config/sitePhase', async original => ({ ...await original(), DEVELOPMENT_SCREEN: false }))
sessionStorage.setItem('statvs-development-access', 'granted')
afterEach(cleanup)

async function open(path, selector) {
  document.body.innerHTML = '<div id="root"></div>'
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>, { container: document.getElementById('root') })
  return waitFor(() => {
    const found = document.querySelector(selector)
    expect(found).not.toBeNull()
    return found
  }, { timeout: 5000 })
}

it('says when and in which languages the showroom answers, by the button of the form', async () => {
  expect(SHOWROOM_FACTS.reply.time).not.toBeNull()
  const form = await open('/pt/contact', '.contact-form-panel form')
  expect(within(form).getByText('Respondemos em X. Falamos Y.')).toBeTruthy()
})

it('leads from a product to what the showroom says of delivery', async () => {
  await open('/en/product/duna/', '.statvs-product-actions')
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  fireEvent.click(screen.getByRole('link', { name: /Delivery and care/ }))
  await waitFor(() => expect(document.querySelector('#delivery')?.textContent).toContain('We deliver to Z.'), { timeout: 5000 })
  expect(scroll.mock.contexts.some(element => element.id === 'delivery')).toBe(true)
})

it.each(['/pt/fabric-library', '/pt/after-care'])('gives the advice of each material on %s', async path => {
  const section = await open(path, '.material-advice')
  expect(section.textContent).toContain('Linha da teca.')
})
