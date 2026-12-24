import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { shownWith } from '../data/productTexts'
import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets } from '../data/productTaxonomy'
import { setsWithTable } from '../data/setTables'
import { kitchenWidth } from '../utils/kitchenWidth'
import { diningPool, isSet, refineProductResults, sortProducts } from '../utils/productList'

afterEach(cleanup)

const wait = { timeout: 30000 }
const open = async path => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  return screen.findAllByRole('article', {}, wait)
}
const linkIn = (navigation, name) => within(screen.getByRole('navigation', { name: navigation })).getByRole('link', { name })
const category = name => linkIn('Switch category', name)
const query = link => Object.fromEntries(new URL(link.href).searchParams)
const kitchens = publicSearchProducts.filter(({ category }) => category === 'kitchen')

describe('the filters of Dining', () => {
  it('narrows by material and by collection, as in the other categories', async () => {
    await open('/en/products/dining')
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    const material = screen.getByRole('combobox', { name: 'Material' })
    const options = within(material).getAllByRole('option').slice(1).map(option => option.value)
    expect(options).toEqual(['upholstered', 'rope', 'aluminium', 'teak', 'ceramic'])
    for (const subcategory of options)
      expect(refineProductResults(diningPool(publicSearchProducts, ''), { category: 'dining', subcategory }).length, subcategory).toBeGreaterThan(0)
    expect(within(screen.getByRole('combobox', { name: 'Collection' })).getByRole('option', { name: 'Reno' })).toBeTruthy()
    fireEvent.pointerDown(material)
    fireEvent.change(material, { target: { value: 'rope' } })
    expect(await screen.findByRole('button', { name: 'Remove filter: Material: Rope' })).toBeTruthy()
    expect(screen.getAllByRole('article').map(card => within(card).getByRole('heading').textContent)).toEqual(['Celia Dining Armchair', 'Lisbon Dining Armchair'])
  }, 40000)

  it.each(['zzz', 'lounger'])('shows every piece when the address asks for a type it does not have: %s', async type => {
    const all = refineProductResults(diningPool(publicSearchProducts, ''), { category: 'dining' })
    expect(await open(`/en/products/dining/?type=${type}`)).toHaveLength(all.length)
    expect(screen.getByRole('link', { name: 'All pieces' }).getAttribute('aria-current')).toBe('page')
  }, 40000)

  it.each([['armchair', 'Chairs'], ['bar-stool', 'Bar chairs'], ['dining-set', 'Dining sets']])('marks the tab of an older name of a type: %s', async (type, name) => {
    await open(`/en/products/dining/?type=${type}`)
    expect(within(document.querySelector('.dining-types')).getByRole('link', { name }).getAttribute('aria-current')).toBe('page')
  }, 40000)
})

it('keeps the order, the view and the filters in the tabs, the ranges and the categories', async () => {
  await open('/en/products/dining/?sort=name&view=list&family=lisbon')
  expect(query(screen.getByRole('link', { name: 'Chairs' }))).toEqual({ type: 'chair', sort: 'name', view: 'list', family: 'lisbon' })
  expect(query(category('Lounge'))).toEqual({ sort: 'name', view: 'list' })
  cleanup()
  await open('/en/products/outdoor-kitchens/?subcat=storage&sort=width&view=list')
  expect(query(linkIn('Kitchen ranges', /^Teak Carbon Line/))).toEqual({ collection: 'carbon-line-teak', subcat: 'storage', sort: 'width', view: 'list' })
  expect(query(category('Lounge'))).toEqual({ view: 'list' })
}, 60000)

it('calls a set by the same rule in every list', async () => {
  expect(publicSearchProducts.filter(product => /\bset\b/i.test(product.name) && !isSet(product))).toEqual([])
  expect(kitchens.filter(isSet)).toEqual([])
  const cards = await open('/en/products/lounge')
  const label = name => within(cards.find(card => within(card).queryByRole('heading', { name, exact: true }))).queryByText('Set', { exact: true })
  for (const name of ['Duna Lounge Set', 'Luanda Corner Sofa & Table', 'Tokyo Lounge Set']) expect(label(name), name).toBeTruthy()
  for (const name of ['Berlin Three-Seater Sofa', 'Luanda Aluminium Armchair']) expect(label(name), name).toBeNull()
}, 40000)

it('shows on the card how wide each kitchen module is, and orders them by it', async () => {
  // Two tables come without measurements from the supplier.
  expect(kitchens.filter(product => !product.width).map(({ id }) => id)).toEqual(['teak-carbon-line-cabinet-table-with-kamado-egg', 'teak-carbon-line-kamado-table'])
  expect(kitchenWidth({ width: 59.8 }, true)).toBe('Largura 59,8 cm')
  expect(kitchenWidth({ width: 83, worktopOnly: true }, false)).toBe('Worktop 83 cm')
  expect(kitchenWidth({}, false)).toBe('')
  const widths = sortProducts(kitchens, { by: 'width' }).map(({ width }) => width || Infinity)
  expect(widths).toEqual([...widths].sort((a, b) => a - b))
  const cards = await open('/en/products/outdoor-kitchens/?sort=width')
  expect(cards[0].textContent).toContain('Width 49 cm')
  expect(screen.getByRole('combobox', { name: 'Sort products' }).value).toBe('width')
}, 40000)

it.each([['en', 0], ['pt', 1]])('says in the list what the catalogue says of each piece (%s)', async (lang, language) => {
  const rows = await open(`/${lang}/products/lounge/?view=list`)
  const withText = publicSearchProducts.filter(product => getProductFacets(product).category === 'lounge' && (product.copy || product.desc))
  expect(withText.length).toBeGreaterThan(20)
  expect(rows.filter(row => row.querySelector('.rd-lede'))).toHaveLength(withText.length)
  // Nothing in a list can be chosen on the spot.
  for (const row of rows) expect(row.querySelector('.rd-lede')?.textContent || '').not.toMatch([/\b(?:Choose|Select)\b/, /\b(?:Escolha|Selecione)\b/][language])
}, 40000)

it('does not take the canopy of a parasol for upholstery', () => {
  expect(publicSearchProducts.filter(({ category }) => category === 'shade').filter(product => getProductFacets(product).materialFamilies.includes('upholstered'))).toEqual([])
})

it('knows the aluminium that the catalogue itself says', () => {
  for (const id of ['bali-lounge-2', 'florida-dining']) expect(getProductFacets(publicSearchProducts.find(product => product.id === id)).materialFamilies).toContain('aluminium')
})

it('lists every set whose page says it is shown with a coffee table', () => {
  const said = Object.entries(shownWith).filter(([, [en]]) => /coffee table/.test(en)).map(([id]) => id)
  const named = publicSearchProducts.filter(({ name, copy, desc }) => /\bcoffee table\b/.test(`${copy?.[0]} ${desc}`) && !/Table/.test(name)).map(({ id }) => id)
  // The ottoman of Santorini stands in for the table.
  expect([...said, ...named].filter(id => id !== 'santorini-lounge' && !setsWithTable.has(id))).toEqual([])
})
