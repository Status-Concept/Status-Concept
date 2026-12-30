import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { fabrics } from '../data/fabrics'
import { canonicalSavedId } from '../data/savedViews'
import { currentPhoto, inLanguage, savedState, terraceItem, selectionLine, terraceMessage, terraceDraft } from './terrace'
import { cardSelection } from './cardSelection'

afterEach(() => { cleanup(); localStorage.clear() })

it('keeps configuration, SKU, quantity, frame and fabric code together', () => {
  const item = terraceItem({ product: { id: 'berlin' }, name: 'Sofa', part: 'centre', view: 1,
    size: { label: 'Large', sku: 'A1' }, colour: { name: 'Lead Chine' }, frame: 'White',
    configuration: ['Centre module', 'Módulo central'] })
  expect(item.route).toBe('/product/berlin?part=centre&view=1&fabric=3756&frame=White&size=A1')
  const line = selectionLine({ ...item, quantity: 3 }, true)
  for (const word of ['3 ×', 'Módulo central', '3756', 'Ref. A1', 'Branco']) expect(line).toContain(word)
  expect(terraceMessage([item], false)).toContain('Centre module')
})

it('omits only automatic URLs when shortening a list', () => {
  const url = 'https://statusconcept.site/en/product/duna/'
  const note = '245 cm\n' + url
  const { text, compact } = terraceDraft([{ id: 'duna', note }], false)
  expect(text).toContain(note + '\n' + url)
  expect(compact).toContain(note)
  expect(compact.split(url)).toHaveLength(2)
})

it('restores guest variants and existing favourites before requesting a quotation', async () => {
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: 'old', name: 'Saved piece' }]))
  const renderAt = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  renderAt('/en/product/berlin-modular-sofa?fabric=3758')
  const save = () => fireEvent.click(screen.getAllByRole('button', { name: /^Save to My Terrace/ })[0])
  expect(await screen.findByText(/Colours are approximate/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'White' }))
  save()
  fireEvent.click(await screen.findByRole('button', { name: 'Nature Grey' }))
  save()
  cleanup()
  renderAt('/en/favorites')
  expect(await screen.findByText('Saved piece')).toBeTruthy()
  const items = screen.getAllByRole('article')
  expect(items).toHaveLength(3)
  fireEvent.click(within(items[1]).getByRole('button', {name:/^Increase quantity: /}))
  const message = new URL(screen.getByRole('link', {name:/^WhatsApp/}).href).searchParams.get('text')
  expect(message).toContain('2 × Berlin Modular Sofa')
  expect(message).toContain('3758')
  expect(message).toContain('10040')
  expect(message).toContain('White')
  fireEvent.click(screen.getByRole('link', { name: /Review enquiry/ }))
  const field = await screen.findByLabelText('Message (optional)')
  const rows = () => document.querySelectorAll('.enquiry-selection li')
  expect(rows()).toHaveLength(2) // the unmatched legacy piece stays in favourites only
  expect(rows()[0].textContent).toContain('2 × Berlin Modular Sofa')
  expect(rows()[0].textContent).not.toContain('https://')
  fireEvent.change(field, { target: { value: 'Please deliver on Friday.' } })
  fireEvent.click(screen.getByRole('link', { name: 'Edit pieces' }))
  const saved = await screen.findAllByRole('article')
  fireEvent.click(within(saved[2]).getByRole('button', { name: /^Remove: / }))
  fireEvent.click(screen.getByRole('link', { name: /Review enquiry/ }))
  expect((await screen.findByLabelText('Message (optional)')).value).toBe('Please deliver on Friday.')
  expect(rows()).toHaveLength(1)
  const revised = document.querySelector('.enquiry-selection ul').textContent
  expect(revised).toContain('2 × Berlin Modular Sofa')
  expect(revised).toContain('3758')
  expect(revised).not.toContain('10040')
}, 15000)

const FAVOURITES = 'status_concept_favorites'
const storedIds = () => JSON.parse(localStorage.getItem(FAVOURITES) || '[]').map(item => item.id)
const openPage = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

it('uses the selected fabric in the Berlin title, both enquiry languages and restored favourites', async () => {
  openPage('/en/product/berlin')
  fireEvent.click(await screen.findByRole('button', { name: 'Sooty' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Berlin Lounge Set · Sooty')
  const enquiry = new URL(document.querySelector('.statvs-product-actions a').href).searchParams
  expect(enquiry.get('product')).toContain('Berlin Lounge Set · Sooty')
  expect(enquiry.get('product_pt')).toContain('Conjunto Berlin · Sooty')
  fireEvent.click(screen.getByText('Save to My Terrace'))
  await waitFor(() => expect(storedIds()).toHaveLength(1))
  const [id] = storedIds()
  expect(inLanguage({ id }, true).name).toBe('Conjunto Berlin · Sooty')
  expect(terraceMessage([{ id }], false)).not.toContain('Lead Chiné')
})

const saveFrom = async path => {
  openPage(path)
  fireEvent.click(await screen.findByText('Save to My Terrace'))
  cleanup()
  return JSON.parse(localStorage.getItem(FAVOURITES)).at(-1)
}

it('keeps different pieces and fabrics of a collection apart', async () => {
  for (const path of ['berlin?view=0', 'berlin?view=1', 'sicily-modular-set?view=0', 'sicily-modular-set?view=1', 'sicily-modular-set?view=2',
    'berlin-armchair?fabric=3756', 'berlin-armchair?fabric=3758']) await saveFrom('/en/product/' + path)
  expect(new Set(storedIds()).size).toBe(7)
}, 30000)

it('opens a piece saved earlier with a view', async () => {
  openPage('/en/product/berlin-armchair?view=1&fabric=3756')
  expect(await screen.findByText('Save to My Terrace')).toBeTruthy()
  expect(document.querySelector('h1').textContent).toContain('Berlin')
})

it('saves a piece once, whatever the angle on screen', async () => {
  await saveFrom('/en/product/berlin-armchair?fabric=3756')
  openPage('/en/product/berlin-armchair?view=2&fabric=3756')
  expect(await screen.findByText('Remove from My Terrace')).toBeTruthy()
  expect(storedIds()).toHaveLength(1)
}, 15000)

it('shows the current picture of a piece whose saved picture was replaced', async () => {
  const saved = { id: '/product/athens?fabric=3757', productId: 'athens', route: '/product/athens?fabric=3757', name: 'Athens Sun Lounger', img: '/product-images/studio/gone.webp' }
  localStorage.setItem(FAVOURITES, JSON.stringify([saved]))
  openPage('/en/favorites')
  await screen.findByRole('article')
  const photo = () => document.querySelector('.terrace-piece')
  expect(photo().getAttribute('src')).toBe(saved.img)
  fireEvent.error(photo())
  expect(photo().getAttribute('src')).toBe(currentPhoto(saved))
  expect(currentPhoto(saved)).toMatch(/^\/product-images\//)
}, 15000)

it('finds the picture of the saved choice again from its address', async () => {
  for (const [path, picture] of [
    ['/en/product/sicily-modular-set?part=ottoman&fabric=002', 'sicily-ottoman-lungo-002'],
    ['/en/product/bali?fabric=3758', 'bali-single-sooty'],
    ['/en/product/bella-reclining-sofa-set?finish=beige-beige', 'bella-reclining-sofa-set-beige-beige'],
    ['/en/product/florida-dining?frame=P3', 'table-florida-240-P3'],
    ['/en/product/side-table-tray?frame=Beige', 'tray'],
  ]) {
    localStorage.clear()
    const saved = await saveFrom(path)
    expect(saved.img, path).toContain(picture)
    expect(currentPhoto({ ...saved, img: 'gone.webp' }), path).toBe(saved.img)
  }
}, 30000)

it('does not ask for a combination that was withdrawn', () => {
  const route = '/product/bella-reclining-sofa-set?finish=dark-beige'
  const saved = { id: route, productId: 'bella-reclining-sofa-set', route, name: 'Bella', configuration: ['Dark cushions with a beige ceramic top', 'Almofadas escuras com tampo cerâmico bege'] }
  expect(terraceMessage([saved], false)).toContain('the saved combination is no longer offered')
  expect(terraceMessage([saved], true)).not.toContain('tampo cerâmico bege')
  const offered = { ...saved, id: route.replace('dark-beige', 'dark-dark'), route: route.replace('dark-beige', 'dark-dark') }
  expect(terraceMessage([offered], false)).toContain('Dark cushions with a dark ceramic top')
})

it('names an angle after the piece it shows', () => {
  expect(canonicalSavedId('/product/berlin-armchair?view=1&fabric=3756')).toBe('/product/berlin-armchair?fabric=3756')
  expect(canonicalSavedId('/product/berlin-three-seater?view=2')).toBe('berlin-three-seater')
  // The front and side photographs show the U-shaped sofa of the second view.
  expect(canonicalSavedId('/product/berlin-modular-sofa?view=3&fabric=3758')).toBe('/product/berlin-modular-sofa?view=1&fabric=3758')
  for (const id of ['manila', '/product/berlin?view=1', '/product/sicily-modular-set?part=centre&view=1&frame=White', undefined])
    expect(canonicalSavedId(id)).toBe(id)
})

it('lists a Duna set saved in brown aluminium as the beige one, once', async () => {
  const saved = (query, more) => ({ id: '/product/duna' + query, productId: 'duna', route: '/product/duna' + query, name: 'Duna Lounge Set', frame: 'Brown', img: '/product-images/catalogue-white/duna.webp', ...more })
  const inSooty = { fabric: 'Sooty', img: '/product-images/studio/study-duna-sooty-v5.webp' }
  localStorage.setItem(FAVOURITES, JSON.stringify([saved('?frame=Brown', { quantity: 2 }), saved('?fabric=3758&frame=Brown', inSooty), saved('?frame=Beige', { frame: 'Beige' })]))
  openPage('/en/favorites')
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2), { timeout: 10000 })
  const [set, sooty] = screen.getAllByRole('article')
  expect(set.textContent).toContain('Frame to confirm: Beige')
  expect(set.querySelector('.terrace-piece').getAttribute('src')).toBe('/product-images/studio/study-duna-beige.webp')
  expect(sooty.querySelector('.terrace-piece').getAttribute('src')).toBe('/product-images/studio/study-duna-beige-sooty-v5.webp')
  expect(set.querySelector('a').getAttribute('href')).toBe('/en/product/duna/?frame=Beige')
  const message = new URL(screen.getByRole('link', { name: /^WhatsApp/ }).href).searchParams.get('text')
  expect(message).toContain('2 × Duna Lounge Set')
  expect(message).not.toContain('Brown')
  expect(storedIds()).toEqual(['/product/duna?frame=Beige', '/product/duna?fabric=3758&frame=Beige'])
  // An account keeps its own list: there the piece is shown and asked for in beige too.
  expect(terraceMessage([saved('?frame=Brown')], true)).toContain('Estrutura a confirmar: Bege')
  expect(currentPhoto(saved('?fabric=3758&frame=Brown', inSooty))).toBe('/product-images/studio/study-duna-beige-sooty-v5.webp')
}, 15000)

it('joins the angles of a list saved earlier and loses nothing', async () => {
  const saved = (id, quantity) => ({ id, productId: 'berlin-armchair', route: id, name: 'Berlin Armchair', quantity })
  localStorage.setItem(FAVOURITES, JSON.stringify([
    { id: 'manila', name: 'Manila' }, saved('/product/berlin-armchair?fabric=3756', 2),
    saved('/product/berlin-armchair?view=1&fabric=3756', 3), { ...saved('/product/berlin-armchair?view=1&fabric=3758'), quantity: undefined },
  ]))
  openPage('/en/favorites')
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3))
  const list = JSON.parse(localStorage.getItem(FAVOURITES))
  expect(list.map(item => item.id)).toEqual(['manila', '/product/berlin-armchair?fabric=3756', '/product/berlin-armchair?fabric=3758'])
  expect(list[1].quantity).toBe(3)
}, 15000)

const kitchens = publicSearchProducts.filter(({ category }) => category === 'kitchen').slice(0, 20)

it('still offers every way to send a list that is too long for a link', async () => {
  localStorage.setItem(FAVOURITES, JSON.stringify(kitchens.map(({ id, name }) => ({ id, name }))))
  openPage('/en/favorites')
  const copy = await screen.findByRole('button', { name: 'Copy the list' })
  const written = vi.fn().mockResolvedValue()
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText: written } } }))
  fireEvent.click(copy)
  expect(await screen.findByText(/List copied/)).toBeTruthy()
  for (const { name } of kitchens) expect(written.mock.calls[0][0]).toContain('1 × ' + name)
  const side = document.querySelector('.my-terrace aside')
  // The email address copies the list as well, as the page says.
  fireEvent.click(side.querySelector('a[href^="mailto:"]'))
  await waitFor(() => expect(written).toHaveBeenCalledTimes(2))
  expect(written.mock.calls[1][0]).toBe(written.mock.calls[0][0])
  vi.unstubAllGlobals()
  expect([...side.querySelectorAll('a')].map(link => link.getAttribute('href').split(/[?:]/)[0])).toEqual(['/en/contact/', 'https', 'mailto', 'tel', '/en/contact/'])
  expect(side.textContent).toContain('This is a long list')
}, 15000)

// A table with lengths, a parasol with sizes, a kitchen with sizes, a chair that was part of a set and a module.
it.each([
  ['dining&type=table', '/en/product/lisbon-dining-table/'],
  ['dining&type=table', '/en/product/laguna-dining-table/'],
  ['shade', '/en/product/glatz-alu-smart/'],
  ['kitchen', '/en/product/teak-carbon-line-kamado-table/'],
  ['lounge&collection=sicily&subcat=upholstered', '/en/products/lounge/?piece=sicily-centre-module', '/en/product/sicily-modular-set/?part=centre&fabric=002'],
  ['dining&type=bar-stool', '/en/product/reno-bar-chair/'],
])('knows a %s piece saved in the catalogue on its page: %s', async (category, path, detail) => {
  openPage('/en/products?cat=' + category)
  await waitFor(() => expect(document.querySelector(`.rd-product-card a[href="${path}"]`)).toBeTruthy())
  const card = document.querySelector(`.rd-product-card a[href="${path}"]`).closest('.rd-product-card')
  fireEvent.click([...card.querySelectorAll('button')].find(button => /My Terrace|favou?rite|save/i.test(button.getAttribute('aria-label'))))
  expect(storedIds()).toHaveLength(1)
  cleanup()
  openPage(path)
  if (detail) {
    const piece = await screen.findByRole('link', { name: 'View this piece' })
    expect(piece.getAttribute('href')).toBe(detail)
    expect(document.querySelector('.piece-actions .terrace-heart').getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(piece)
  }
  expect(await screen.findByText('Remove from My Terrace')).toBeTruthy()
}, 30000)

it.each([
  ['local-product-2c87b088d9e8', '/en/products?cat=dining&type=table', 'Lisbon'],
  ['teak-carbon-line-kamado-table', '/en/products?cat=kitchen', 'Kamado'],
  ['sicily-corner-module', '/en/products?cat=lounge&collection=sicily&subcat=upholstered', 'Sicily'],
])('knows %s saved from a card before its choice was part of the entry', async (id, page, name) => {
  localStorage.setItem(FAVOURITES, JSON.stringify([{ id, name, route: '/product/' + id }]))
  openPage(page)
  const hearts = await screen.findAllByRole('button', { name: /^Save to My Terrace/, pressed: true })
  expect(hearts).toHaveLength(1)
  fireEvent.click(hearts[0])
  await waitFor(() => expect(storedIds()).toEqual([]))
  expect(screen.queryByRole('button', { name: /^Save to My Terrace/, pressed: true })).toBeNull()
}, 30000)

it('asks for the one fabric of a piece that was saved in another', () => {
  for (const id of ['/product/local-product-c014dbcbcb5b?part=chair&fabric=3758', '/product/local-product-c014dbcbcb5b?fabric=10040'])
    expect(selectionLine(inLanguage({ id: canonicalSavedId(id) }, false), false)).toMatch(/Lead Chiné/)
})

const SICILY = '/en/product/sicily-modular-set?part='
it.each([
  ['local-product-2c87b088d9e8'], ['florida-dining'],
  // The part of a set that was saved is the piece with a page of its own now.
  ['/product/local-product-7bd1a805d19d?part=table', '/en/product/laguna-dining-table/'],
  ['/product/local-product-c014dbcbcb5b?part=chair&fabric=3758', '/en/product/reno-bar-chair/'],
  ['glatz-sombrano-s-plus'], ['glatz-alu-smart'], ['glatz-alu-twist'], ['glatz-castello-pro'], ['glatz-palazzo-noblesse'],
  ['teak-carbon-line-cabinet-table-with-kamado-egg'], ['teak-carbon-line-kamado-table'],
  ['sicily-corner-module', SICILY + 'corner'], ['sicily-centre-module', SICILY + 'centre'], ['sicily-ottoman', SICILY + 'ottoman'],
  ['duna'], ['side-table-tray'],
])('knows %s on its page when the catalogue saved it without a choice', async (id, page = '/en/product/' + id) => {
  localStorage.setItem(FAVOURITES, JSON.stringify([{ id, name: 'Saved earlier' }]))
  openPage(page)
  fireEvent.click(await screen.findByText('Remove from My Terrace'))
  await waitFor(() => expect(storedIds()).toEqual([]))
  expect(screen.getByText('Save to My Terrace')).toBeTruthy()
})

it('keeps another size of a piece saved without a choice as a piece of its own', async () => {
  const id = 'local-product-2c87b088d9e8'
  localStorage.setItem(FAVOURITES, JSON.stringify([{ id, name: 'Saved earlier' }]))
  openPage('/en/product/' + id + '?size=ABA09.0004')
  fireEvent.click(await screen.findByText('Save to My Terrace'))
  await waitFor(() => expect(storedIds()).toHaveLength(2))
  expect(storedIds()[1]).toContain('size=ABA09.0004')
})

it.each([
  ['sicily-corner-module', 'Sicily Corner Module', 'Módulo de canto Sicily'],
  ['sicily-centre-module', 'Sicily Centre Module', 'Módulo central Sicily'],
  ['sicily-ottoman', 'Sicily Ottoman', 'Pufe Sicily'],
])('asks for the module that the earliest lists call %s, and not for the whole set', (id, name, ptName) => {
  for (const item of [{ id, name }, { id, name, route: '/product/' + id }, { id: '/product/' + id, name, route: '/product/' + id }]) {
    expect(terraceMessage([item], false).split('\n')[1]).toMatch(new RegExp('^1 × ' + name + '( |$)'))
    expect(terraceMessage([item], true).split('\n')[1]).toMatch(new RegExp('^1 × ' + ptName + '( |$)'))
  }
})

it('goes on from the next piece after a withdrawn one that has a page', async () => {
  const withdrawn = routableProducts.find(product => product.withdrawn)
  localStorage.setItem(FAVOURITES, JSON.stringify([{ id: withdrawn.id, name: withdrawn.name }, { id: 'duna', name: 'Duna' }, { id: 'side-table-tray', name: 'Tray' }]))
  openPage('/en/favorites')
  const removals = await screen.findAllByRole('button', { name: /^Remove: / })
  const names = [...document.querySelectorAll('.terrace-line h2')].map(title => title.textContent)
  fireEvent.click(removals[1])
  await waitFor(() => expect(document.activeElement.textContent).toBe(names[2]))
}, 30000)

it('says a name or a finish only once', () => {
  const line = (name, configuration, pt = false) => selectionLine({ id: 'x', name, configuration }, pt, false)
  expect(line('Sicily Ottoman', ['Ottoman', 'Pufe'])).toBe('Sicily Ottoman')
  expect(line('Espreguiçadeira dupla Gibraltar', ['Double sun lounger', 'Espreguiçadeira dupla'], true)).toBe('Espreguiçadeira dupla Gibraltar')
  expect(line('Poltrona Berlin · Estrutura branca', ['Armchair', 'Poltrona'], true)).toBe('Poltrona Berlin · Estrutura branca')
  expect(line('Sofá Berlin de três lugares', ['Three-seater', 'Sofá de três lugares'], true)).toBe('Sofá Berlin de três lugares')
  expect(line('Berlin Lounge Set · Lead Chiné', ['Three-seater', 'Sofá de três lugares'])).toBe('Berlin Lounge Set · Lead Chiné · Three-seater')
})

it('sends a short list ready to read in the email, with the page of each piece', async () => {
  localStorage.setItem(FAVOURITES, JSON.stringify([{ id: '/product/berlin?view=1&fabric=3756', productId: 'berlin', route: '/product/berlin?view=1&fabric=3756', name: 'Berlin Lounge Set · Lead Chiné',
    configuration: ['Three-seater', 'Sofá de três lugares'], fabric: 'Lead Chine' }]))
  openPage('/en/favorites')
  const mail = await waitFor(() => { const link = document.querySelector('aside a[href^="mailto:"]'); expect(link).toBeTruthy(); return link })
  const body = new URL(mail.href).searchParams.get('body')
  expect(body).toMatch(/1 × Berlin Lounge Set · Lead Chiné · Three-seater · Fabric Lead Chiné 3756\nhttps:\/\/statusconcept\.site\/en\/product\/berlin\/\?view=1&fabric=3756/)
  // The line under the name does not repeat the end of it.
  expect(document.querySelector('.terrace-line h2 + p').textContent).toBe('Three-seater · Fabric Lead Chiné 3756')
}, 30000)

it('goes on from the next piece when one is removed', async () => {
  localStorage.setItem(FAVOURITES, JSON.stringify(['One', 'Two'].map(name => ({ id: name, name }))))
  openPage('/en/favorites')
  fireEvent.click(await screen.findByRole('button', { name: 'Remove: One' }))
  await waitFor(() => expect(document.activeElement.textContent).toBe('Two'))
  expect(screen.getByText('Removed: One')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Remove: Two' }))
  await waitFor(() => expect(document.activeElement.textContent).toBe('My Terrace'))
}, 30000)

it('keeps the fabric a piece was saved in, when it comes in more than one', () => {
  const several = routableProducts.filter(({ photosByFabric }) => Object.keys(photosByFabric || {}).length > 1)
  expect(several.map(({ id }) => id)).toContain('crete-sun-lounger')
  for (const product of several) {
    for (const name of Object.keys(product.photosByFabric)) {
      const saved = terraceItem({ product, name: product.name, colour: fabrics.find(fabric => fabric.name === name) })
      expect(inLanguage(saved, false).fabric, product.id).toBe(saved.fabric)
    }
  }
})

// An account keeps only the address and the quantity, so another device has nothing else to show the piece with.
it('knows a piece again from its address alone, in both languages', () => {
  const berlin = routableProducts.find(product => product.id === 'berlin-modular-sofa')
  const choices = [
    ...publicSearchProducts.map(product => cardSelection(product, false)),
    terraceItem({ product: berlin, name: 'Berlin', view: 2, colour: fabrics[0] }),
  ]
  const lost = choices.flatMap(item => [false, true].filter(pt => {
    const known = inLanguage({ id: item.id, quantity: 1 }, pt)
    return savedState(known) !== 'offered' || !currentPhoto(known)
      || selectionLine(known, pt) !== selectionLine(inLanguage(item, pt), pt)
  }).map(pt => [item.id, pt, selectionLine(inLanguage({ id: item.id }, pt), pt), selectionLine(inLanguage(item, pt), pt)].join(' | ')))
  expect(lost).toEqual([])
})
