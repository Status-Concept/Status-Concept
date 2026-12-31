import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App'
import { brandText } from '../data/furnitureBrands'
import { isIllustration } from '../data/illustratedPhotos'
import { lowTables } from '../data/lowTables'
import { publicSearchProducts } from '../data/productCatalog'
import { pageProduct } from '../data/productPages'

// The coffee and side tables that came from the photograph archive: a page each, in both languages and in the right filter.
const Address = () => { const { pathname, search } = useLocation(); return <output data-testid="address">{pathname + search}</output> }
const open = async path => {
  render(<MemoryRouter initialEntries={[path]}><App /><Address /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, { timeout: 10000 })
}
const shown = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')

const TYPES = {
  'tokyo-coffee-table': 'coffee-table', 'bora-bora-coffee-table': 'coffee-table', 'bari-firepit-coffee-table': 'coffee-table', 'santorini-coffee-table': 'coffee-table', 'tahiti-coffee-table': 'coffee-table',
  'cuba-side-table': 'side-table', 'conrad-side-table': 'side-table', 'u-shaped-side-table': 'side-table',
}

afterEach(() => { cleanup(); localStorage.clear() })

describe('tables from the archive', () => {
  it('are on the site once each, with real photographs and no measurement of our own', () => {
    expect(Object.fromEntries(lowTables.map(({ id, productType }) => [id, productType[0]]))).toEqual(TYPES)
    for (const { id, copy } of lowTables) {
      const offered = publicSearchProducts.filter(product => product.id === id)
      expect(offered, id).toHaveLength(1)
      expect([offered[0].category, brandText(offered[0], false)], id).toEqual(['tables', ['ABLE']])
      const page = pageProduct(id)
      expect(page.dimensions || page.specs?.dimensions || page.sizeOptions, id).toBeUndefined()
      // Digits would be a size the photographs cannot tell.
      expect(copy.join(' '), id).not.toMatch(/\d/)
      for (const image of page.images) {
        expect(existsSync('public' + image), image).toBe(true)
        // Drawn from their photographs: the Santorini, the Tahiti, the white Conrad side table and four of the Tokyo.
        expect(isIllustration(image), image).toBe(/(santorini|tahiti)-coffee-table|conrad-side-table-white|tokyo-coffee-table-\w+-[\w-]+-v4/.test(image))
      }
    }
  })

  it.each(['coffee-table', 'side-table'])('are in the %s filter they belong to, and not in the other', async type => {
    await open('/en/products/coffee-side-tables?type=' + type)
    const cards = (await screen.findAllByRole('article')).map(card => card.textContent)
    for (const { id, name } of lowTables) expect(cards.filter(text => text.includes(name)), name).toHaveLength(TYPES[id] === type ? 1 : 0)
  })

  it.each(lowTables.flatMap(({ id, name, ptName, copy }) => [['en', id, name, copy[0]], ['pt', id, ptName, copy[1]]]))('open in %s: %s', async (lang, id, name, text) => {
    await open(`/${lang}/product/${id}/`)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name)
    expect(document.querySelector('main').textContent).toContain(text)
    expect(document.querySelector('main').textContent).toContain(lang === 'pt' ? 'Pedir medidas' : 'Ask for dimensions')
  })
})

describe('the finish of a table', () => {
  it.each([
    ['en', 'Frame', 'Charcoal', 'Top', 'Light Grey'], ['pt', 'Estrutura', 'Antracite', 'Tampo', 'Cinzento-claro'],
  ])('opens the Tokyo on the one we have photographed (%s)', async (lang, frame, frameName, top, topName) => {
    await open(`/${lang}/product/tokyo-coffee-table/`)
    expect(shown()).toContain('tokyo-coffee-table-1')
    expect(screen.getByRole('combobox', { name: frame }).selectedOptions[0].textContent).toBe(frameName)
    expect(screen.getByRole('combobox', { name: top }).selectedOptions[0].textContent).toBe(topName)
    expect(document.querySelector('main').textContent).toContain(`${frame} · ${frameName} / ${top} · ${topName}`)
  })

  it.each([['en', 'Frame', /^AI illustration\./], ['pt', 'Estrutura', /^Ilustração IA\./]])('shows the black Tokyo on its photograph (%s)', async (lang, frame, label) => {
    await open(`/${lang}/product/tokyo-coffee-table/`)
    expect(screen.queryByText(label)).toBeNull()
    fireEvent.change(screen.getByRole('combobox', { name: frame }), { target: { value: 'Matte Black' } })
    await waitFor(() => expect(shown()).toContain('tokyo-coffee-table-black-black'))
    expect(screen.getByTestId('address').textContent).toBe(`/${lang}/product/tokyo-coffee-table/?finish=matte-black-matte-black`)
    expect(screen.queryByText(label)).toBeNull()
  })

  it('has the Tokyo in five finishes, each with a picture of its own', () => {
    const { finishes } = lowTables.find(({ id }) => id === 'tokyo-coffee-table')
    expect(finishes.map(({ frame, top }) => [frame, top])).toEqual([
      ['Charcoal', 'Light Grey'], ['Matte Black', 'Matte Black'], ['Matte Black', 'White'], ['White', 'Light Grey'], ['White', 'White'],
    ])
    expect(new Set(finishes.map(({ images }) => images[0])).size).toBe(5)
  })

  it('changes the photograph and the address of the Conrad', async () => {
    await open('/pt/product/conrad-side-table/')
    expect(shown()).toContain('conrad-side-table-charcoal')
    fireEvent.change(screen.getByRole('combobox', { name: 'Cor' }), { target: { value: 'White' } })
    await waitFor(() => expect(shown()).toContain('conrad-side-table-white'))
    expect(screen.getByTestId('address').textContent).toBe('/pt/product/conrad-side-table/?finish=white')
    expect(document.querySelector('main').textContent).toContain('Cor · Branco')
  })

  it.each([['matte-black-grey', 'black'], ['white-light-grey', 'white'], ['charcoal-grey', 'charcoal']])('opens the U-shaped table in %s from its address', async (key, file) => {
    await open('/en/product/u-shaped-side-table/?finish=' + key)
    await waitFor(() => expect(shown()).toContain('u-shaped-side-table-' + file))
  })
})

it.each([
  ['en', 'Ask the showroom which ones can be ordered. The side table has a page of its own.'],
  ['pt', 'Pergunte ao showroom quais pode encomendar. A mesa de apoio tem uma página própria.'],
])('does not send a visitor of the Conrad to ask for a table that has a page (%s)', async (lang, note) => {
  render(<MemoryRouter initialEntries={[`/${lang}/product/conrad/`]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, { timeout: 15000 })
  expect(document.querySelector('main').textContent).toContain(note)
  expect(document.querySelector(`main a[href^="/${lang}/product/conrad-side-table"]`)).toBeTruthy()
})
