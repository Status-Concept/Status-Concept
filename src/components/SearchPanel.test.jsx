import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import SearchPanel from './SearchPanel'
import { publicSearchProducts } from '../data/productCatalog'
import { findResults } from '../utils/productSearch'

afterEach(() => cleanup())

function Address() {
  const { pathname, search } = useLocation()
  return <p data-testid="address">{pathname + search}</p>
}

function renderSearch(address = '/en/products') {
  const onClose = vi.fn()
  render(
    <MemoryRouter initialEntries={[address]}>
      <SearchPanel open onClose={onClose} />
      <Address />
    </MemoryRouter>,
  )
  return onClose
}

describe('SearchPanel', () => {
  it('focuses the search field and returns product suggestions as the user types', async () => {
    renderSearch()
    const input = screen.getByRole('combobox', { name: /Search products/i })
    await waitFor(() => expect(document.activeElement).toBe(input))

    fireEvent.change(input, { target: { value: 'Sicily modular' } })
    expect(await screen.findByRole('option', { name: /Sicily Modular Set/i })).toBeTruthy()
  })

  it('supports Portuguese catalogue intent even when product data is English', async () => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'cozinha teca' } })
    expect((await screen.findAllByRole('option')).length).toBeGreaterThan(0)
  })

  it('does not suggest discontinued Bermuda products or their collection', async () => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'bermuda' } })

    expect(await screen.findByText(/Try a product type/)).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('No results')
    expect(screen.queryByRole('option', { name: /Bermuda/i })).toBeNull()
  })

  it('shows a matching collection as a small card', async () => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'lisbon' } })
    const card = await screen.findByRole('option', { name: /Open collection/ })
    expect(card.className).toContain('site-search-collection-result')
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' })
    expect(card.className).toBe('site-search-collection-result is-active')
  })

  it('shows the products under the collection they belong to', async () => {
    renderSearch()
    const search = value => fireEvent.change(screen.getByRole('combobox'), { target: { value } })
    search('oxford')
    expect(await screen.findByRole('option', { name: /Open collection/ })).toBeTruthy()
    // The daybed is in another category than the card opens.
    expect(screen.getByRole('option', { name: /Oxford Daybed/ })).toBeTruthy()
    search('dining')
    expect(screen.getAllByRole('option').length).toBeGreaterThan(5)
    expect(screen.queryByRole('option', { name: /Open collection/ })).toBeNull()
    expect(screen.getByRole('option', { name: /View all \d+ results/ })).toBeTruthy()
  })

  it.each(['laguna set', 'dining set', 'conjunto bern'])('leads "%s" to Inspiration, where the sets are', async value => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value } })
    expect((await screen.findByRole('option', { name: /Inspiration/ })).getAttribute('href')).toBe('/en/images/#dining')
  })

  it('leads "coffee" to the coffee tables', async () => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'coffee' } })
    expect((await screen.findByRole('option', { name: /^Coffee & side tables\s*→?$/ })).getAttribute('href')).toMatch(/coffee|tables/)
    expect(screen.queryByRole('option', { name: /^Dining→?$/ })).toBeNull()
  })

  it('opens the results with Enter, wherever the pointer rests', async () => {
    renderSearch()
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'sofa' } })
    const second = (await screen.findAllByRole('option'))[1]
    fireEvent.mouseEnter(second)
    fireEvent.mouseMove(second)
    expect(second.getAttribute('aria-selected')).toBe('false')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByTestId('address').textContent).toBe('/en/products/?q=sofa')
  })

  it.each([' ', '!', ' -- '])('suggests nothing for "%s"', value => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value } })
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByRole('status').textContent).toBe('')
    expect(screen.getByText('Popular searches')).toBeTruthy()
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    expect(screen.getByTestId('address').textContent).toBe('/en/products')
  })

  it('keeps the keyboard in the search box after a suggestion', async () => {
    renderSearch()
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'zzzz' } })
    const suggestion = await screen.findByRole('button', { name: 'Modular sofas' })
    suggestion.focus()
    fireEvent.click(suggestion)
    expect(input.value).toBe('Modular sofas')
    expect(document.activeElement).toBe(input)
  })

  it.each(['glatz', 'cozinha', 'mesa', 'berlin', 'espreguiçadeira', 'sicilia', 'celia', 'teak carbon line'])('shows "%s" in Portuguese on a Portuguese page', async value => {
    renderSearch('/pt/products')
    fireEvent.change(screen.getByRole('combobox'), { target: { value } })
    const options = await screen.findAllByRole('option')
    expect(options.length).toBeGreaterThan(1)
    for (const option of options.filter(link => /\/product\/|collection=|\?q=celia/i.test(link.getAttribute('href')))) {
      expect(option.textContent).not.toMatch(/Parasols|kitchen|sunlounger|dining|tables|shade|Outdoor/)
      expect(option.querySelector('.site-search-product-copy > span')?.hasAttribute('data-no-translate') ?? true).toBe(true)
    }
    expect(options.some(link => link.textContent.includes(`Ver os ${findResults(publicSearchProducts, value).found.length} resultados`))).toBe(true)
  })

  it('submits search with Enter', async () => {
    const onClose = renderSearch()
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'teak table' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('offers recovery paths instead of a dead end when nothing matches', async () => {
    renderSearch()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'volcanic glass sculpture' } })
    expect(await screen.findByText(/Try a product type/)).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('No results')
    expect(screen.getByRole('link', { name: /Ask the showroom team/i })).toBeTruthy()
  })
})
