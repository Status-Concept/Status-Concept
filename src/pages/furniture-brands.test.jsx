import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import App from '../App'

afterEach(cleanup)

const Address = () => <output data-testid="address">{useLocation().pathname + useLocation().search}</output>
const open = path => render(<MemoryRouter initialEntries={[path]}><App /><Address /></MemoryRouter>)
const card = async name => (await screen.findByRole('heading', { name, exact: true })).closest('article')

describe('the brand on cards', () => {
  it('writes one brand, or the brand of each piece of a set', async () => {
    open('/en/products/lounge')
    expect(within(await card('Duna Lounge Set')).getByText('ABLE')).toBeTruthy()
    cleanup()
    open('/en/products/lounge?subcat=upholstered')
    expect(within(await card('Sicily Modular Set')).getByText('DIVANO')).toBeTruthy()
    expect((await card('Berlin Lounge Set · Lead Chiné')).querySelector('.rd-product-cat').textContent).toBe('Set · Seating: DIVANO · Table: ABLE')
  })

  it('keeps saying that dining sets are sets, also in Portuguese', async () => {
    open('/pt/products/dining?type=sets')
    await screen.findAllByRole('article')
    const lines = [...document.querySelectorAll('.rd-product-cat')].map(line => line.textContent)
    expect(lines).toContain('Conjunto · ABLE')
    expect(lines).toContain('Conjunto · Mesa: ABLE · Cadeiras: DIVANO')
  })

  it('leaves the brand out while it is not known', async () => {
    open('/en/products/sun-loungers')
    expect((await card('Corsica Sun Lounger')).querySelector('.rd-product-cat')).toBeNull()
  })
})

describe('the brand filter', () => {
  it.each([['en', 'Brand'], ['pt', 'Marca']])('narrows the list and is kept in the address (%s)', async (lang, label) => {
    open(`/${lang}/products/lounge`)
    await screen.findAllByRole('article')
    const everything = screen.getAllByRole('article').length
    const select = screen.getByRole('combobox', { name: label, hidden: true })
    expect([...select.options].map(option => option.text)).toEqual([label, 'ABLE', 'DIVANO'])
    fireEvent.change(select, { target: { value: 'able' } })
    await waitFor(() => expect(screen.getByTestId('address').textContent).toBe(`/${lang}/products/lounge/?brand=able`))
    const lines = [...document.querySelectorAll('.rd-product-cat')].map(line => line.textContent)
    expect(lines.length).toBeLessThan(everything)
    for (const line of lines) expect(line).toContain('ABLE')
  })

  it('works beside the dining tabs and in search results', async () => {
    open('/en/products/dining?brand=divano')
    expect((await screen.findAllByRole('article')).length).toBe(4)
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Piece type' })).getByRole('link', { name: 'Chairs' }))
    await waitFor(() => expect(screen.getByTestId('address').textContent).toBe('/en/products/dining/?brand=divano&type=chair'))
    expect([...document.querySelectorAll('.rd-product-cat')].map(line => line.textContent).join()).not.toContain('ABLE')
    cleanup()
    open('/en/products?q=berlin&brand=able')
    await screen.findAllByRole('article')
    for (const line of document.querySelectorAll('.rd-product-cat')) expect(line.textContent).toContain('ABLE')
  })

  it.each(['shade', 'outdoor-kitchens', 'coffee-side-tables', 'sun-loungers'])('is not offered where there is nothing to choose: %s', async category => {
    open('/en/products/' + category)
    await screen.findAllByRole('article')
    expect(screen.queryByRole('combobox', { name: 'Brand', hidden: true })).toBeNull()
  })

  it('ignores a brand that does not exist', async () => {
    open('/en/products/lounge?type=sofa&brand=other')
    const all = (await screen.findAllByRole('article')).length
    cleanup()
    open('/en/products/lounge?type=sofa')
    expect(await screen.findAllByRole('article')).toHaveLength(all)
  })
})

describe('the brand on product pages', () => {
  const line = async path => {
    open(path)
    await waitFor(() => expect(document.querySelector('.rd-product-panel h1')).toBeTruthy())
    return document.querySelector('.product-brand')?.textContent
  }

  it.each([
    ['/en/product/duna', 'Brand: ABLE'],
    ['/pt/product/duna', 'Marca: ABLE'],
    ['/en/product/berlin', 'Brand: Seating: DIVANO · Table: ABLE'],
    ['/pt/product/berlin', 'Marca: Assentos: DIVANO · Mesa: ABLE'],
    ['/en/product/local-product-951bb7c63b93?part=chair', 'Brand: DIVANO'],
    ['/en/product/local-product-951bb7c63b93?part=table', 'Brand: ABLE'],
    ['/en/product/snooze-emu', 'Brand: Emu'],
    ['/en/product/corsica', undefined],
    ['/en/product/glatz-alu-twist', undefined],
  ])('%s', async (path, expected) => expect(await line(path)).toBe(expected))
})
