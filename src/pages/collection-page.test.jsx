import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { collectionPieces } from '../utils/productList'
import { findResults } from '../utils/productSearch'
import { slug } from '../utils/productLinks'
import { familySlug } from '../data/collectionNames'
import { getProductFacets } from '../data/productTaxonomy'
import { fabricVariants } from '../utils/collectionFabrics'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const open = path => {
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}
const cards = async () => (await screen.findAllByRole('article')).map(card => {
  const link = card.querySelector('.rd-card-link')
  return { name: link.textContent, collection: new URL(link.href).searchParams.get('collection') }
})
const chosen = () => document.querySelector('.collection-pieces [aria-current="true"]')?.textContent

// Read from the catalogue, so a new piece changes no test: every product named after the collection, of whatever category.
const familyOf = key => publicSearchProducts.filter(product => product.category !== 'kitchen'
  && [product.collectionName, product.collection].some(name => name && familySlug(slug(name.split(' ')[0])) === key))

it('shows each collection of the lounge as one card, and every other piece on its own', async () => {
  open('/en/products/lounge/')
  const all = await cards()
  const collections = all.filter(({ collection }) => collection)
  expect(new Set(collections.map(({ collection }) => collection)).size).toBe(collections.length)
  expect(collections.map(({ name }) => name)).toEqual(expect.arrayContaining(['Sicily', 'Luanda', 'Bali', 'Berlin', 'Antigua']))
  // No piece of a joined collection has a card too.
  const joined = new Set(collections.flatMap(({ collection }) => collectionPieces(publicSearchProducts, collection).map(({ name }) => name)))
  expect(all.filter(({ name, collection }) => !collection && joined.has(name))).toEqual([])
  // One card for each joined collection and one for each piece of the category in none of them.
  const lounge = publicSearchProducts.filter(product => getProductFacets(product).category === 'lounge')
  const inCollections = new Set(collections.flatMap(({ collection }) => familyOf(collection)))
  const expected = collections.length + lounge.filter(product => !inCollections.has(product)).length
  expect(expected).toBeLessThan(lounge.length)
  expect(all).toHaveLength(expected)
  expect(screen.getByRole('status').textContent.trim()).toBe(`${expected} products and collections`)
  cleanup()
  open('/pt/products/lounge/')
  expect(await cards()).toHaveLength(expected)
  expect(screen.getByRole('status').textContent.trim()).toBe(`${expected} produtos e coleções`)
})

it('counts products alone where the list joins none', async () => {
  open('/en/products/sun-loungers/')
  const { length } = await cards()
  expect(screen.getAllByRole('status')[0].textContent.trim()).toBe(length + ' products shown')
  cleanup()
  open('/en/products/lounge/?type=pouf')
  const count = (await cards()).length
  expect(screen.getByRole('status').textContent.trim()).toBe(count + (count === 1 ? ' product shown' : ' products shown'))
})

it.each(['luanda', 'oxford', 'bella', 'reno', 'lisbon', 'laguna', 'zanzibar', 'crete', 'tahiti', 'celia'])('has all the pieces of %s, of every category', collection => {
  const names = products => products.map(({ name }) => name).sort()
  expect(names(collectionPieces(publicSearchProducts, collection))).toEqual(names(familyOf(collection)))
  expect(familyOf(collection).length).toBeGreaterThan(0)
})

it.each(['dining', 'coffee-side-tables'])('has no collection of a single piece among the cards of %s', async category => {
  open(`/en/products/${category}/`)
  for (const { collection } of (await cards()).filter(card => card.collection)) expect(collectionPieces(publicSearchProducts, collection).length, collection).toBeGreaterThan(1)
})

it('shows a table on the card of a collection among the tables', async () => {
  open('/en/products/coffee-side-tables/')
  const card = (await screen.findByRole('link', { name: 'Berlin', exact: true })).closest('article')
  expect(card.querySelector('img').getAttribute('src')).toContain('berlin-coffee-table')
})

it('never joins the sun loungers and the daybeds', async () => {
  open('/en/products/sun-loungers/')
  const all = await cards()
  expect(all.filter(({ collection }) => collection)).toEqual([])
  expect(all).toHaveLength(publicSearchProducts.filter(({ category }) => category === 'sunlounger').length)
})

it.each([
  ['berlin', ['Berlin Sun Lounger', 'Berlin Coffee Table', 'Berlin Side Table']],
  ['bali', ['Bali Sun Lounger']],
  ['sicily', ['Sicily Ottoman']],
  ['antigua', ['Antigua Three-Seater Sofa']],
])('lists all the pieces of %s, of whatever category', async (collection, others) => {
  open(`/en/products/lounge/?collection=${collection}`)
  const list = await screen.findByRole('list', { name: / pieces$/ })
  const names = within(list).getAllByRole('link').map(link => link.textContent)
  expect(names.toSorted()).toEqual(collectionPieces(publicSearchProducts, collection).map(({ name }) => name).toSorted())
  expect(names).toEqual(expect.arrayContaining(others))
})

it.each([['en', 'View this piece'], ['pt', 'Ver a peça']])('changes the large picture with the piece, says its name and goes back to the one before in %s', async (lang, label) => {
  const router = open(`/${lang}/products/lounge/?collection=antigua`)
  const [first, second] = within(await screen.findByRole('list', { name: /Antigua/ })).getAllByRole('link')
  const said = document.querySelector('.collection-photo [aria-live="polite"]')
  expect(screen.queryByRole('link', { name: label })).toBeNull()
  fireEvent.click(first)
  await waitFor(() => expect(chosen()).toBe(first.textContent))
  expect(said.textContent).toBe(first.textContent)
  const picture = () => document.querySelector('.collection-photo img').getAttribute('src')
  expect(picture()).toBe(first.querySelector('img').getAttribute('src'))
  expect(screen.getByRole('link', { name: label }).getAttribute('href')).toMatch(new RegExp(`^/${lang}/product/`))
  fireEvent.click(second)
  await waitFor(() => expect(chosen()).toBe(second.textContent))
  expect(picture()).toBe(second.querySelector('img').getAttribute('src'))
  router.navigate(-1)
  await waitFor(() => expect(chosen()).toBe(first.textContent))
  expect(picture()).toBe(first.querySelector('img').getAttribute('src'))
})

it.each([
  ['lounge', 'sicily', true],
  ['dining', 'laguna', false],
  ['coffee-side-tables', 'conrad', false],
])('reveals the controls on selection and re-selection in %s, leaving visible pieces and history alone', async (category, collection, fits) => {
  const router = open(`/pt/products/${category}/?collection=${collection}`)
  const [first, second] = within(await screen.findByRole('list', { name: /Peças/ })).getAllByRole('link')
  const figure = document.querySelector('.collection-photo')
  Object.defineProperty(figure, 'offsetHeight', { value: fits ? 400 : window.innerHeight + 20 })
  const target = fits ? figure : figure.querySelector('figcaption')
  const scroll = vi.fn()
  const reduced = category === 'dining'
  const media = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation(query =>
    query === '(prefers-reduced-motion: no-preference)' ? { matches: !reduced } : media(query))
  target.scrollIntoView = scroll
  target.getBoundingClientRect = () => ({ top: 200, bottom: window.innerHeight + 75 })
  fireEvent.click(first)
  await waitFor(() => expect(scroll).toHaveBeenCalledWith({ block: fits ? 'nearest' : 'end', behavior: reduced ? 'instant' : 'smooth' }))
  fireEvent.click(first)
  await waitFor(() => expect(scroll).toHaveBeenCalledTimes(2))
  target.getBoundingClientRect = () => ({ top: 120, bottom: 500 })
  fireEvent.click(second)
  await waitFor(() => expect(chosen()).toBe(second.textContent))
  target.getBoundingClientRect = () => ({ top: -350, bottom: -100 })
  router.navigate(-1)
  await waitFor(() => expect(chosen()).toBe(first.textContent))
  expect(scroll).toHaveBeenCalledTimes(2)
})

it('has a link for each piece, which the keyboard reaches in the order they are shown', async () => {
  open('/en/products/lounge/?collection=berlin')
  const links = within(await screen.findByRole('list', { name: 'Berlin pieces' })).getAllByRole('link')
  // Real links with an address: the Tab key reaches each and Enter opens it.
  for (const link of links) {
    expect(link.tabIndex).toBe(0)
    expect(new URL(link.href).searchParams.get('piece')).toBeTruthy()
  }
})

it('opens a collection named without its category, and the two pieces of one that no list joins', async () => {
  open('/en/products/?collection=berlin')
  expect(within(await screen.findByRole('list', { name: 'Berlin pieces' })).getAllByRole('link')).toHaveLength(familyOf('berlin').length)
  cleanup()
  open('/en/products/lounge/?collection=celia')
  expect(within(await screen.findByRole('list', { name: 'Celia pieces' })).getAllByRole('link')).toHaveLength(familyOf('celia').length)
})

it('opens the collection when the piece in the address does not exist', async () => {
  open('/en/products/lounge/?collection=berlin&piece=constructor')
  expect(await screen.findByText('Choose a piece to see it here.')).toBeTruthy()
  expect(chosen()).toBeUndefined()
})

it.each([['en', 'More from this collection', 'View this piece'], ['pt', 'Mais desta coleção', 'Ver a peça']])(
  'keeps one Sicily fabric across the photo, all four pieces, navigation and detail link in %s',
  async (lang, heading, openLabel) => {
    const router = open(`/${lang}/products/lounge/?collection=sicily`)
    const list = await screen.findByRole('list', { name: /Sicily/ })
    const links = within(list).getAllByRole('link')
    const pieces = collectionPieces(publicSearchProducts, 'sicily', 'lounge')
    expect(links).toHaveLength(4)
    expect(screen.queryByRole('heading', { name: heading })).toBeNull()
    fireEvent.click(links[0])
    await screen.findByRole('heading', { name: heading })
    const check = (name, code, index) => {
      const photos = pieces.map(piece => fabricVariants(piece).find(variant => variant.name === name).src)
      expect(document.querySelector('.collection-photo img').getAttribute('src')).toBe(photos[index])
      expect(links.map(link => link.querySelector('img').getAttribute('src'))).toEqual(photos)
      expect(links.map(link => new URL(link.href).searchParams.get('fabric'))).toEqual(Array(4).fill(code))
      expect(links[index].getAttribute('aria-current')).toBe('true')
      const detail = new URL(screen.getByRole('link', { name: openLabel }).href).searchParams
      expect(detail.get('fabric')).toBe(code)
      expect(detail.get('part')).toBe(pieces[index].part || null)
    }
    check('Lungo 002', '002', 0)
    const grey = screen.getByRole('button', { name: 'Lead Chiné' })
    grey.focus()
    fireEvent.click(grey)
    await waitFor(() => expect(grey.getAttribute('aria-pressed')).toBe('true'))
    expect(document.activeElement).toBe(grey)
    check('Lead Chine', '3756', 0)
    fireEvent.click(links[1])
    await waitFor(() => expect(chosen()).toBe(links[1].textContent))
    check('Lead Chine', '3756', 1)
    fireEvent.click(screen.getByRole('button', { name: 'Savane Whisper' }))
    await waitFor(() => expect(router.state.location.search).toContain('fabric=J349'))
    check('Savane Whisper', 'J349', 1)
    router.navigate(-1)
    await waitFor(() => expect(chosen()).toBe(links[0].textContent))
    check('Lead Chine', '3756', 0)
  })

it('retains the chosen fabric across a fixed table without changing the table or offering it upholstery', async () => {
  open('/en/products/lounge/?collection=berlin&piece=berlin&fabric=3758')
  const list = await screen.findByRole('list', { name: 'Berlin pieces' })
  const table = within(list).getByRole('link', { name: 'Berlin Coffee Table' })
  const name = 'Berlin Lounge Set · Sooty'
  const sofa = within(list).getByRole('link', { name })
  const tabletop = table.querySelector('img').getAttribute('src')
  const fabric = sofa.querySelector('img').getAttribute('src')
  expect(fabric).toContain('sooty')
  fireEvent.click(table)
  await waitFor(() => expect(chosen()).toBe('Berlin Coffee Table'))
  expect(document.querySelector('.fabric-picker')).toBeNull()
  expect(document.querySelector('.collection-photo img').getAttribute('src')).toBe(tabletop)
  expect(new URL(screen.getByRole('link', { name: 'View this piece' }).href).searchParams.has('fabric')).toBe(false)
  expect(sofa.querySelector('img').getAttribute('src')).toBe(fabric)
  fireEvent.click(sofa)
  await waitFor(() => expect(chosen()).toBe(name))
  expect(screen.getByRole('button', { name: 'Sooty', pressed: true })).toBeTruthy()
})

it('keeps the photographed set on a filtered card until a specific Sicily piece has been chosen', async () => {
  open('/en/products/lounge/?type=modular')
  fireEvent.click(await screen.findByRole('link', { name: 'Sicily Modular Set' }))
  const list = await screen.findByRole('list', { name: 'Sicily pieces' })
  expect(chosen()).toBeUndefined()
  expect(screen.queryByRole('group', { name: 'Fabric colour' })).toBeNull()
  fireEvent.click(within(list).getByRole('link', { name: 'Sicily Ottoman' }))
  await screen.findByRole('group', { name: 'Fabric colour' })
  expect(document.querySelector('.collection-photo img').getAttribute('src')).toContain('sicily-ottoman-lungo')
})

it('can return to the original Crete daybed after the single available fabric study', async () => {
  open('/en/products/sun-loungers/?piece=crete-lounger')
  const original = await screen.findByRole('button', { name: 'Original' })
  const photo = document.querySelector('.collection-photo img')
  const first = photo.getAttribute('src')
  fireEvent.click(screen.getByRole('button', { name: 'Lead Chiné' }))
  await waitFor(() => expect(photo.getAttribute('src')).toContain('crete-lead-chine'))
  fireEvent.click(original)
  await waitFor(() => expect(photo.getAttribute('src')).toBe(first))
})

it.each([
  ['/en/products/lounge/?browse=collections', 'Lounge'],
  ['/en/products/sun-loungers/?browse=collections', 'Sun loungers & daybeds'],
])('leads from the old page of the collections to the category: %s', async (path, title) => {
  open(path)
  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy()
  expect((await screen.findAllByRole('article')).length).toBeGreaterThan(5)
})

it.each(['black-stainless-steel', 'carbon-line-teak', 'teak'])('still opens the kitchen range %s as a list of kitchens', async range => {
  open(`/en/products/outdoor-kitchens/?collection=${range}`)
  const kitchens = publicSearchProducts.filter(({ category, collection }) => category === 'kitchen' && collection === range)
  expect(kitchens.length).toBeGreaterThan(2)
  expect(await screen.findAllByRole('article')).toHaveLength(kitchens.length)
  expect(document.querySelector('.collection-pieces')).toBeNull()
})

it.each([
  ['/en/products/dining/?collection=bora', 'Bora Bora', 'bora-bora'], ['/pt/products/shade/?collection=giant', 'Chapéus de sol gigantes', 'giant-parasols'],
])('opens the collection that a part of its name belongs to: %s', async (path, name, key) => {
  const router = open(path)
  expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(name)
  expect(new URLSearchParams(router.state.location.search).get('collection')).toBe(key)
})

it.each([['en', 'Aluminium centre-pole parasols'], ['pt', 'Chapéus de sol de mastro central em alumínio']])('names a group of parasols in the language of the page (%s)', async (lang, name) => {
  open(`/${lang}/products/shade/?collection=aluminium-centre-pole-parasols`)
  expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(name)
})

it.each(['reno', 'laguna', 'bella', 'lisbon', 'berlin', 'conrad'])('offers the collection %s among the results, as the search panel does', async name => {
  open('/en/products/?q=' + name)
  const { collection } = findResults(publicSearchProducts, name)
  const link = (await screen.findByRole('heading', { level: 2, name: collection.name })).closest('a')
  expect(new URL(link.href).searchParams.get('collection')).toBe(name)
})

it('leaves the brand behind when the category of a list changes', async () => {
  const router = open('/en/products/lounge/?brand=able&sort=name')
  await screen.findAllByRole('article')
  fireEvent.click(within(screen.getByRole('navigation', { name: 'Switch category' })).getByRole('link', { name: 'Shade solutions' }))
  await waitFor(() => expect(router.state.location.pathname).toContain('/products/shade'))
  expect(router.state.location.search).toBe('?sort=name')
  expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0)
})

it('counts among the results only the pieces of the chosen brand, and keeps it from one category to the next', async () => {
  const results = open('/en/products/?q=set&brand=able')
  const tabs = async () => within(await screen.findByRole('group', { name: /^Filter sea/ }))
  const numberOf = button => Number(button.textContent.match(/\d+$/)[0])
  const names = (await tabs()).getAllByRole('button').map(button => button.textContent.replace(/\d+$/, ''))
  expect(names.length).toBeGreaterThan(2)
  let sum = 0
  for (const name of [...names.slice(1), names[0]]) {
    fireEvent.click((await tabs()).getByRole('button', { name: text => text.startsWith(name) }))
    await waitFor(async () => expect((await tabs()).getByRole('button', { pressed: true }).textContent).toContain(name))
    expect(results.state.location.search).toContain('brand=able')
    const shown = numberOf((await tabs()).getByRole('button', { pressed: true }))
    expect(await screen.findAllByRole('article')).toHaveLength(shown)
    if (name === names[0]) expect(shown).toBe(sum)
    sum += shown
  }
})

it.each([
  ['dining', 'laguna', true, 'laguna-dining-set/01'], ['coffee-side-tables', 'conrad', false, 'conrad-side-table'], ['lounge', 'sicily', true, 'collection-covers/sicily'],
])('fills the frame with a setting and shows a cut-out whole: %s, %s', async (category, collection, fills, file) => {
  open(`/en/products/${category}/?collection=${collection}`)
  await screen.findByRole('list', { name: / pieces$/ })
  const picture = document.querySelector('.collection-photo img')
  expect(picture.getAttribute('src')).toContain(file)
  expect(Boolean(picture.closest('.whole-collection'))).toBe(fills)
})

it.each([['pt', 'Chapéus de sol gigantes'], ['en', 'Giant parasols']])('names a found collection in the language of the page (%s)', async (lang, title) => {
  open(`/${lang}/products/?q=giant+parasols`)
  const card = await screen.findByRole('region', { name: /Coleção encontrada|Matching collection/ })
  expect(within(card).getByRole('heading').textContent).toBe(title)
})
