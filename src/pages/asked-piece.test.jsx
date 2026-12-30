import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from '../App'
import { removedSetIds } from '../data/discontinuedCatalogueProducts'
import { pageProduct } from '../data/productPages'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { sicilyPartNames } from '../data/sicilyModules'

// What reaches the showroom is the piece the page is about.
const FAVOURITES = 'status_concept_favorites'
const slow = { timeout: 10000 }
const open = address => render(<MemoryRouter initialEntries={[address]}><App /></MemoryRouter>)
const query = (link, name) => new URL(link.href).searchParams.get(name)
const asked = (link, lang) => (lang === 'pt' && query(link, 'product_pt')) || query(link, 'product')
// The link of the page and the icon of the phone bar say the same.
const whatsapp = () => {
  const texts = screen.getAllByRole('link', { name: /WhatsApp/ }).map(link => query(link, 'text'))
  expect(new Set(texts).size).toBe(1)
  return texts[0]
}
const stored = () => JSON.parse(localStorage.getItem(FAVOURITES) || '[]')
const save = list => localStorage.setItem(FAVOURITES, JSON.stringify(list))

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const modules = Object.entries(sicilyPartNames).flatMap(([part, names]) => [['en', part, names[0]], ['pt', part, names[1]]])

it.each(modules)('asks for the module of the page whichever photograph is open (%s, %s)', async (lang, part, name) => {
  open(`/${lang}/product/sicily-modular-set/?part=${part}`)
  const heading = await screen.findByRole('heading', { level: 1, name }, slow)
  const others = Object.values(sicilyPartNames).flat().filter(other => other !== name)
  const photos = document.querySelectorAll('.rd-thumbs button')
  expect(photos.length).toBeGreaterThanOrEqual(3)
  const requests = new Set()
  for (const photo of photos) {
    fireEvent.click(photo)
    expect(heading.textContent).toBe(name)
    const proposal = document.querySelector('.statvs-product-actions a[href*="enquiry=1"]')
    const phone = document.querySelector('.rd-mobile-cta a')
    for (const text of [asked(proposal, lang), asked(phone, lang), whatsapp()]) {
      expect(text).toContain(name)
      for (const other of others) expect(text).not.toContain(other)
      expect(text).not.toMatch(/· (Corner module|Centre module|Ottoman|Módulo de canto|Módulo central|Pufe)/)
    }
    requests.add(proposal.href)
  }
  // The photograph changes nothing of the request, and saving it twice keeps one piece.
  expect(requests.size).toBe(1)
  fireEvent.click(photos[0])
  fireEvent.click(document.querySelector('.terrace-save button'))
  fireEvent.click(photos[2])
  expect(screen.getByRole('button', { name: lang === 'pt' ? /Retirar do meu terraço/ : /Remove from My Terrace/ })).toBeTruthy()
  expect(stored()).toHaveLength(1)
  expect(stored()[0]).toMatchObject({ name, route: expect.stringContaining('part=' + part) })
}, 20000)

it('corrects a module that was saved from the photograph of another one', async () => {
  save([{ id: '/product/sicily-modular-set?part=ottoman', productId: 'sicily-modular-set', route: '/product/sicily-modular-set?part=ottoman',
    name: 'Sicily Ottoman', img: '/assets/sicily-corner.jpg', configuration: ['Corner module', 'Módulo de canto'], quantity: 2 }])
  open('/pt/favorites')
  expect(await screen.findByRole('heading', { name: 'Pufe Sicily' }, slow)).toBeTruthy()
  expect(whatsapp()).toContain('2 × Pufe Sicily')
  expect(whatsapp()).not.toContain('Módulo de canto')
  expect(document.querySelector('.terrace-piece').getAttribute('src')).toContain('ottoman')
  cleanup()
  open('/pt/product/sicily-modular-set/?part=ottoman')
  expect(await screen.findByRole('button', { name: /Retirar do meu terraço/ }, slow)).toBeTruthy()
}, 20000)

// The set that left leads to Inspiration, so it has no page of its own.
const withdrawn = routableProducts.filter(product => product.withdrawn && !removedSetIds.has(product.id))

it.each(['en', 'pt'])('offers no way to order a withdrawn product, nor asks to confirm its finishes (%s)', async lang => {
  expect(withdrawn.length).toBeGreaterThan(0)
  const pages = [...withdrawn.map(({ id }) => id + '/'), 'local-product-694810e0af53/?part=table']
  for (const id of pages) {
    open(`/${lang}/product/${id}`)
    await screen.findByText(lang === 'pt' ? 'Já não faz parte da coleção' : 'No longer in the collection', {}, slow)
    expect(document.querySelectorAll('.rd-mobile-cta, main a[href*="enquiry=1"], main a[href*="wa.me"]').length, id).toBe(0)
    const panel = document.querySelector('main').textContent
    expect([...document.querySelectorAll('main img')].filter(img => img.getAttribute('src').includes(id.split('/')[0])), id).toEqual([])
    expect(panel, id).not.toMatch(/confirm the model|Confirme o modelo|Check the piece and finishes|Confirme a peça|what is included|o que está incluído|individual availability|venda em separado/)
    cleanup()
  }
}, 60000)

it('starts every product name with a capital or a number', () => {
  const names = routableProducts.flatMap(({ id }) => { const page = pageProduct(id); return [page?.name, page?.ptName] }).filter(Boolean)
  expect(names.filter(name => /^\p{Ll}/u.test(name))).toEqual([])
})

it.each(['en', 'pt'])('keeps pieces that left the collection in My Terrace, said so and out of the request (%s)', async lang => {
  const [gone] = withdrawn
  const [sold] = publicSearchProducts
  save([{ id: sold.id, name: sold.name }, { id: gone.id, name: gone.name, quantity: 2 }, { id: 'made-up', name: 'Made up' }])
  open(`/${lang}/favorites`)
  const pieces = await screen.findAllByRole('article', {}, slow)
  expect(pieces).toHaveLength(3)
  const notice = lang === 'pt' ? /Já não faz parte da coleção/ : /No longer in the collection/
  expect(pieces.map(piece => Boolean(within(piece).queryByText(notice)))).toEqual([false, true, true])
  // The withdrawn one still has a page, with the pieces that look like it. The other has none.
  expect(pieces.map(piece => piece.querySelectorAll('h2 a').length)).toEqual([1, 1, 0])
  expect(whatsapp()).toContain('1 × ')
  expect(whatsapp()).not.toContain('2 × ')
  expect(whatsapp()).not.toContain('Made up')
  const text = whatsapp().split('\n')[1].replace(' · ', '')
  fireEvent.click(document.querySelector('aside a[href*="terrace=1"]'))
  const field = await waitFor(() => { const box = document.getElementById('enquiry-message'); expect(box).toBeTruthy(); return box }, slow)
  await waitFor(() => expect(document.querySelector('.enquiry-selection ul')?.textContent).toBe(text))
  expect(field.value).toBe('')
  expect(field.required).toBe(false)
  fireEvent.change(field, { target: { value: 'Blue fabric please' } })
  expect(document.querySelector('.enquiry-selection ul').textContent).toBe(text)
  expect(field.value).toBe('Blue fabric please')
}, 20000)

it('sends no request when nothing in the list is sold any more', async () => {
  save([{ id: withdrawn[0].id, name: withdrawn[0].name }])
  open('/en/favorites')
  expect(await screen.findByText(/None of these pieces is in the current collection/, {}, slow)).toBeTruthy()
  expect(document.querySelectorAll('aside a[href*="wa.me"], aside a[href*="terrace=1"]')).toHaveLength(0)
  fireEvent.click(screen.getByRole('button', { name: /^Remove: / }))
  expect(stored()).toEqual([])
  cleanup()
  // An old link to the form does not start a request with nothing in it.
  save([{ id: withdrawn[0].id, name: withdrawn[0].name }])
  open('/en/contact?enquiry=1&terrace=1')
  await screen.findByRole('heading', { level: 1 }, slow)
  await import('../utils/terrace')
  await waitFor(() => expect(document.getElementById('enquiry-message')).toBeTruthy(), slow)
  expect(document.getElementById('enquiry-message').value).toBe('')
}, 15000)

it('follows a saved piece to the product it joined, once', async () => {
  save([{ id: 'local-product-762049aaaf37', name: 'Old Reno name', sku: 'OLD', quantity: 3 }, { id: 'local-product-7bd1a805d19d', name: 'Laguna' },
    { id: 'antigua-white-frame-sofa', name: 'Antigua white' }])
  open('/en/favorites')
  expect(await screen.findAllByRole('article', {}, slow)).toHaveLength(2)
  const today = id => routableProducts.find(product => product.id === id).name
  expect(whatsapp()).toContain('3 × ' + today('local-product-7bd1a805d19d'))
  expect(whatsapp()).toContain('1 × ' + today('antigua-three-seater'))
  expect(whatsapp()).not.toMatch(/Old Reno|OLD|Antigua white/)
  cleanup()
  open('/en/product/antigua-three-seater/?fabric=10040')
  expect(await screen.findByRole('button', { name: /Remove from My Terrace/ }, slow)).toBeTruthy()
}, 20000)

it.each([
  ['local-product-951bb7c63b93?part=table', 'Bella Dining Table'], ['local-product-951bb7c63b93?part=chair', 'Bella Dining Armchair'],
  ['local-product-7bd1a805d19d?part=table', 'Laguna Dining Table'], ['local-product-26644af809e8?part=chair', 'Lisbon Dining Armchair'],
  ['local-product-c014dbcbcb5b?part=chair', 'Reno Bar Chair'],
])('knows a piece saved from a set on the page it has now: %s', async (address, name) => {
  save([{ id: '/product/' + address, name: 'Old name', quantity: 2 }])
  open('/en/product/' + address)
  expect((await screen.findByRole('heading', { level: 1, name }, slow))).toBeTruthy()
  expect(await screen.findByRole('button', { name: /Remove from My Terrace/ }, slow)).toBeTruthy()
}, 20000)

it('keeps the keyboard on the quantity when a button of it stops working, and asks for no picture of a piece that left', async () => {
  const [gone] = withdrawn
  const [sold] = publicSearchProducts
  save([{ id: sold.id, name: sold.name, quantity: 2 }, { id: gone.id, name: gone.name, img: `/product-images/catalog/${gone.id}/01.webp` }])
  open('/en/favorites')
  const less = await screen.findByRole('button', { name: /^Decrease quantity/ }, slow)
  less.focus()
  fireEvent.click(less)
  expect(document.activeElement.getAttribute('aria-label')).toMatch(/^Increase quantity/)
  expect(document.querySelectorAll('.terrace-piece')).toHaveLength(1)
}, 20000)
