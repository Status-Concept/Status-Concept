import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { glatzDetails } from '../data/glatzDetails'
import { selectionDetails, selectionLine } from '../utils/terrace'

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
  })
}

it.each(['berlin-nature-grey-set', 'luanda-corner-sofa-nature-grey'])('offers the samples of a fabric that is only named in the photograph: %s', async id => {
  await open(`/pt/product/${id}/`, '.statvs-product-actions')
  expect(screen.getByRole('link', { name: /amostras/ }).getAttribute('href')).toContain('intent=samples')
})

it.each(['berlin-armchair', 'berlin-three-seater', 'antigua-two-seater'])('offers the samples once where the fabric is named and can also be chosen: %s', async id => {
  await open(`/pt/product/${id}/`, '.colour-product-picker')
  expect(screen.getAllByRole('link', { name: /amostras/ })).toHaveLength(1)
})

it('names the category of every piece of a list in one language', async () => {
  await open('/pt/products/sun-loungers/?view=list', '.rd-kicker')
  const labels = [...document.querySelectorAll('.rd-kicker')].map(label => label.textContent)
  expect(labels.length).toBeGreaterThan(5)
  expect(labels.filter(label => /sun loungers/i.test(label))).toEqual([])
})

it('writes the groups and the fastenings of the parasols as sentences', async () => {
  await open('/en/products/shade/', '.rd-product-card')
  expect(document.body.textContent).toContain('Aluminium centre-pole parasols')
  expect(document.body.textContent).not.toContain('Centre Pole')
  for (const { specs } of Object.values(glatzDetails)) for (const { value } of specs) expect(value).not.toMatch(/, (?:Ground|Wall|Grass|Balcony) /)
})

it('keeps the codes of a table for the message to the showroom', () => {
  const table = { id: 'lisbon-dining-table', name: 'Lisbon Dining Table', size: '226 cm', sku: 'ABA09.0003' }
  expect(selectionDetails(table, false, false)).not.toContain('ABA09')
  expect(selectionLine(table, false)).toContain('SKU ABA09.0003')
})

it.each(['lounge', 'dining', 'sun-loungers', 'coffee-side-tables', 'shade'])('says something of every piece in the list of %s', async category => {
  await open(`/pt/products/${category}/?view=list`, 'article')
  const silent = [...document.querySelectorAll('article')].filter(card => !card.querySelector('.rd-lede')).map(card => card.querySelector('h2').textContent)
  expect(silent).toEqual([])
})

it('keeps the order and the view when a collection is opened', async () => {
  await open('/pt/products/lounge/?sort=name&view=list', 'article')
  const opened = [...document.querySelectorAll('a.rd-card-link')].map(link => new URL(link.href).searchParams).filter(search => search.has('collection'))
  expect(opened.length).toBeGreaterThan(3)
  for (const search of opened) expect([search.get('sort'), search.get('view')]).toEqual(['name', 'list'])
})

it('never leads from a product to a list without products', async () => {
  // A piece that left the collection, of a category that has no other.
  const page = await open('/pt/product/local-product-72fcff5f1b7f/', '.withdrawn-page')
  expect([...page.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(['/pt/contact/', '/pt/products/'])
  expect(page.textContent).not.toContain('em baixo')
  cleanup()
  expect((await open('/pt/product/duna/', '.rd-back-link')).getAttribute('href')).toBe('/pt/products/lounge/')
})

it.each([['/pt/products/?cat=decor', 'Mobiliário de exterior', 'Outdoor furniture'], ['/en/products/?cat=decor', 'Outdoor furniture', 'Mobiliário de exterior']])('writes the request of an empty list in both languages: %s', async (path, here, there) => {
  await open(path, '.catalogue-recovery')
  const asked = new URL([...document.querySelectorAll('.catalogue-recovery a')].find(link => link.href.includes('/contact')).href).searchParams
  const words = [...asked.values()].join(' | ')
  expect(words).toContain(here)
  expect(words).toContain(there)
})
