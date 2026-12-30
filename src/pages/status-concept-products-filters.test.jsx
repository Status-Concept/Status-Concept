import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { inspirationSets } from '../data/inspirationSets'
import { sicilyPartNames } from '../data/sicilyModules'
import { refineProductResults } from '../utils/productList'
import { searchProducts } from '../utils/productSearch'

afterEach(cleanup)

function open(path) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('combined catalogue search filters', () => {
  it('only filters by confirmed capacities and drops the filter on the chairs tab', async () => {
    open('/en/products?cat=dining&type=table&seats=8')
    const remove = await screen.findByRole('button', { name: 'Remove filter: Confirmed seats: 8 seats' })
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('226 cm · 8 seats')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Chairs' }).getAttribute('href')).not.toContain('seats=')
    fireEvent.click(remove)
    await waitFor(() => expect(screen.getAllByRole('article').length).toBeGreaterThan(1))
  })

  it.each([
    ['/pt/products/dining/?seats=10', '284 cm · 10 lugares', '284'],
    ['/en/products/?q=table+for+6', '166 cm · 6 seats', '166'],
    ['/pt/products/?q=mesa+284+cm&view=list', '284 cm · 10 lugares', '284'],
  ])('carries the matching size to the product and My Terrace: %s', async (path, label, size) => {
    localStorage.clear()
    open(path)
    const card = (await screen.findByText(label)).closest('article')
    const link = card.querySelector('.rd-card-link')
    expect(new URL(link.href).searchParams.get('size')).toBe(size)
    fireEvent.click(card.querySelector('.terrace-heart'))
    const saved = JSON.parse(localStorage.getItem('status_concept_favorites'))
    expect(saved).toHaveLength(1)
    expect(saved[0].size).toBe(size + ' cm')
    localStorage.clear()
  })

  it('counts and scopes the four separate Sicily pieces consistently', async () => {
    open('/en/products?q=Sicily')
    expect(await screen.findByRole('region', { name: 'Matching collection' })).toBeTruthy()
    for (const [name] of Object.values(sicilyPartNames)) expect(screen.getByRole('heading', { name, exact: true })).toBeTruthy()
    const count = screen.getAllByRole('article').length
    expect(screen.getByRole('button', { name: new RegExp(`^All\\s*${count}$`) })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Lounge\\s*${count}$`) }))
    expect(await screen.findByText(count + ' results')).toBeTruthy()
    expect(screen.getAllByRole('article')).toHaveLength(count)
    expect(screen.queryByRole('region', { name: 'Matching collection' })).toBeNull()
  })

  it('lists no dining set, and keeps the bar table sold with its chairs among the bar tables', async () => {
    open('/en/products?cat=dining&type=bar-table')
    expect(await screen.findByText('Bora Bora Slim Bar Table & Chairs')).toBeTruthy()
    cleanup()
    open('/en/products?q=dining+sets')
    expect((await screen.findByRole('link', { name: 'See the dining sets on Inspiration' })).getAttribute('href')).toBe('/en/images/#dining')
    const names = screen.getAllByRole('article').map(card => within(card).getByRole('heading').textContent)
    expect(names.length).toBeGreaterThan(10)
    for (const { name } of inspirationSets) expect(names).not.toContain(name)
    cleanup()
    open('/pt/products?q=conjuntos+de+jantar')
    expect(await screen.findByRole('link', { name: 'Ver os conjuntos de jantar na Inspiração' })).toBeTruthy()
    cleanup()
    open('/en/products?q=Reno')
    await screen.findAllByRole('article')
    expect(screen.queryByRole('link', { name: 'See the dining sets on Inspiration' })).toBeNull()
  }, 30000)

  it('finds the Sicily ottoman by type without requiring a separate collection parameter', async () => {
    open('/en/products?q=Sicily&cat=lounge&type=pouf')
    expect(await screen.findByRole('heading', { name: 'Sicily Ottoman', exact: true })).toBeTruthy()
    for (const name of ['Sicily Centre Module', 'Sicily Corner Module']) expect(screen.queryByRole('heading', { name, exact: true })).toBeNull()
  })

  it.each(['type=nonexistent-type', 'subcat=rope&type=nonexistent-type'])(
    'does not replace an empty direct category filter with all collections: %s', async (filter) => {
      open(`/en/products?cat=lounge&${filter}`)
      expect(await screen.findByText('0 products shown')).toBeTruthy()
      expect(screen.queryByRole('region', { name: 'Collections' })).toBeNull()
      expect(screen.queryAllByRole('article')).toHaveLength(0)
      fireEvent.click(screen.getByRole('button', { name: 'Clear filters', exact: true }))
      expect(await screen.findByRole('heading', { name: 'Duna Lounge Set', exact: true })).toBeTruthy()
      expect(screen.queryByRole('region', { name: 'Collections' })).toBeNull()
    },
  )

  it.each([['lounge', ['Upholstered', 'Aluminium', 'Rope'], ['Teak']], ['shade', [], ['Pergolas', 'Awnings']]])(
    'offers only filters that return products in %s', async (category, present, absent) => {
      open(`/en/products?cat=${category}`)
      await screen.findAllByRole('article')
      const options = screen.getAllByRole('option', { hidden: true }).map(option => option.textContent)
      for (const name of present) expect(options).toContain(name)
      for (const name of absent) expect(options).not.toContain(name)
    },
  )

  it('shows modular products when following the direct menu filter', async () => {
    open('/en/products?cat=lounge&type=modular')
    expect(await screen.findByRole('heading', { name: 'Berlin Modular Sofa', exact: true })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Collections' })).toBeNull()
    expect(screen.getAllByRole('article').length).toBeGreaterThan(0)
  })

  it.each([
    ['q=Berlin&cat=lounge&collection=berlin&subcat=upholstered&type=modular', 'Berlin Modular Sofa'],
    ['q=Sicily&cat=lounge&collection=sicily&subcat=upholstered&type=pouf', 'Sicily Ottoman', 2],
  ])('renders the exact positive intersection for %s', async (query, name, count = 1) => {
    open(`/en/products?${query}`)
    expect(await screen.findByRole('heading', { name, exact: true })).toBeTruthy()
    expect(screen.getAllByRole('article')).toHaveLength(count)
    expect(screen.getByText(count === 1 ? '1 result' : `${count} results`)).toBeTruthy()
  })

  it('does not reintroduce discontinued Bermuda pieces through the pouf filter', async () => {
    open('/en/products?q=Bermuda&cat=lounge&type=pouf')
    expect(await screen.findByText('0 results')).toBeTruthy()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('keeps the order and the view when the category of the results changes', async () => {
    open('/en/products?q=berlin&sort=name&view=list')
    fireEvent.click(await screen.findByRole('button', { name: /^Lounge/ }))
    await waitFor(() => expect(screen.getByRole('button', { name: /^Lounge/ }).getAttribute('aria-pressed')).toBe('true'))
    expect(screen.getByRole('combobox', { name: /sort/i }).value).toBe('name')
    expect(document.querySelector('.rd-product-grid.editorial')).toBeNull()
  })

  it('does not offer a Lounge collection in an empty Dining search', async () => {
    open('/en/products?q=Bali&cat=dining')
    expect(await screen.findByText('0 results')).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Matching collection' })).toBeNull()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: /^All\s*3$/ }))
    expect(await screen.findByRole('region', { name: 'Matching collection' })).toBeTruthy()
  })

  it.each(['type=nonexistent-type', 'subcat=rope', 'collection=nonexistent-collection'])(
    'applies %s instead of replacing filtered results with the Berlin shortcut', async (filter) => {
      open(`/en/products?q=Berlin&cat=lounge&${filter}`)
      expect(await screen.findByText('0 results')).toBeTruthy()
      expect(screen.queryByRole('region', { name: 'Matching collection' })).toBeNull()
      expect(screen.queryAllByRole('article')).toHaveLength(0)
      fireEvent.click(screen.getByRole('button', { name: 'Clear filters', exact: true }))
      const results = await screen.findAllByRole('article')
      expect(screen.getByText(results.length + ' results')).toBeTruthy()
      for (const card of results) expect(card.textContent).toContain('Berlin')
    },
  )
})

describe('filter intersection contract', () => {
  // Kitchens and shade have one list of types in place of materials.
  const categories = ['lounge', 'dining', 'sunlounger', 'decor', 'statues']
  const fixtures = categories.flatMap((category) => ['alpha', 'beta'].flatMap((collection) => (
    ['upholstered', 'rope', 'aluminium'].flatMap((material) => ['sofa', 'armchair'].map((type) => ({
      id: `${category}-${collection}-${material}-${type}`,
      name: `Needle ${category} ${collection}`,
      category,
      collection,
      productType: [type],
      subcategories: [material],
    })))
  )))

  it.each(categories)('keeps search, collection, material and type intersections in %s', (category) => {
    for (const collection of ['', 'alpha', 'beta', 'missing']) {
      for (const subcategory of ['', 'upholstered', 'rope', 'aluminium', 'missing']) {
        for (const type of ['', 'sofa', 'armchair', 'missing']) {
          for (const query of ['Needle', 'Needle alpha', 'absent']) {
            const results = refineProductResults(searchProducts(fixtures, query), { category, collection, subcategory, type })
            const expected = fixtures.filter((product) => (
              product.category === category
              && (!collection || product.collection === collection)
              && (!subcategory || product.subcategories[0] === subcategory)
              && (!type || product.productType[0] === type)
              && (query === 'Needle' || (query === 'Needle alpha' && product.collection === 'alpha'))
            ))
            expect(results.map(({ id }) => id).sort()).toEqual(expected.map(({ id }) => id).sort())
          }
        }
      }
    }
  })
})
