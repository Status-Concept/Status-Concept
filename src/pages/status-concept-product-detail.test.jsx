import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets } from '../data/productTaxonomy'
import { berlinProducts, retiredBerlinProductIds } from '../data/berlinCollection'
import { approvedExtraPhoto, approvedWhitePhoto, parasolPhoto } from '../data/approvedWhitePhotos'
import { withoutLeftOut } from '../data/leftOutPhotos'
import { loungeSets } from '../data/loungeSets'
import { terraceScene } from '../data/terraceScenes'
import ProductDetail from './status-concept-product-detail'

const renderProduct = (id, lang = 'en') => render(
  <MemoryRouter initialEntries={[`/${lang}/product/${id}`]}>
    <AuthProvider><FavoritesProvider>
      <Routes>
        <Route path="/en/product/:id" element={<ProductDetail />} />
        <Route path="/pt/product/:id" element={<ProductDetail />} />
        <Route path="/en/products/lounge" element={<h1>Berlin collection destination</h1>} />
      </Routes>
    </FavoritesProvider></AuthProvider>
  </MemoryRouter>,
)

afterEach(cleanup)

// First in the file: a part that loads apart is only missing the first time it is asked for.
it.each(['duna', 'athens'])('draws the fabrics of %s together with the buttons under them', id => {
  renderProduct(id)
  const picker = document.querySelector('.colour-product-picker')
  expect(picker?.querySelectorAll('.fabric-choices button').length).toBeGreaterThan(0)
  expect(picker.compareDocumentPosition(document.querySelector('.statvs-product-actions')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

it('shows Portuguese filter names and kitchen names on Portuguese pages', () => {
  renderProduct('manila', 'pt')
  expect(document.body.textContent).toContain('Material: Estofado')
  expect(document.body.textContent).not.toContain('Upholstered')
  cleanup()
  renderProduct('teak-carbon-line-side-burner-cabinet-with-ceramic-top', 'pt')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Teak Carbon Line: armário com queimador lateral e tampo em cerâmica')
  const enquiry = new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product_pt')
  expect(enquiry).toContain('Teak Carbon Line Side Burner Cabinet with Ceramic Top')
})

it('shows the measurements of a kitchen in their own columns', () => {
  const table = id => {
    renderProduct(id)
    fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
    expect(document.querySelector('.piece-footprint')).toBeNull()
    return Array.from(document.querySelectorAll('.rd-dim-table tr'), row => Array.from(row.children, cell => cell.textContent))
  }
  expect(table('teak-carbon-line-side-burner-cabinet-with-ceramic-top')).toEqual([
    ['Piece', 'W', 'D', 'H'], ['Teak Carbon Line Side Burner Cabinet with Ceramic Top', '59 cm', '62.5 cm', '94.7 cm'],
  ])
  cleanup()
  expect(table('teak-modular-outdoor-kitchen-barbecue-unit-with-6-burner-barbecue')[1].slice(1)).toEqual(['110 cm*', '57.5 cm*', '54 cm*'])
  expect(document.querySelector('.rd-dim-table + p').textContent).toBe('* 110 × 57.5 × 54 cm (W × D × H). The depth leaves out the lid and the controls, which stick out; with the lid open it is 68 cm')
})

it.each([['en', '10 seats', 'Height'], ['pt', '10 lugares', 'Altura']])('shows only the chosen Lisbon footprint in %s', (lang, seats, height) => {
  renderProduct('local-product-2c87b088d9e8?size=284', lang)
  fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
  const diagram = document.querySelector('.piece-footprint')
  expect(diagram.textContent).toContain(seats + ': 284 cm × 98 cm')
  expect(diagram.textContent).toContain(height + ': 76 cm')
  fireEvent.click(document.querySelector('.table-sizes button'))
  expect(diagram.textContent).toContain('166 cm × 90 cm')
})

it('shows the chosen Sicily module without adding other modules to its footprint', () => {
  renderProduct('sicily-modular-set?part=centre')
  fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
  expect(document.querySelector('.piece-footprint .sr-only').textContent).toContain('105 cm × 110 cm')
  expect(document.querySelector('.piece-footprint select')).toBeNull()
})

it('lets the visitor check individual pieces of a set', () => {
  renderProduct('berlin-modular-sofa')
  fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
  const diagram = document.querySelector('.piece-footprint')
  expect(diagram.textContent).toContain('273 cm × 97 cm')
  fireEvent.change(screen.getByLabelText('Piece in diagram'), { target: { value: '1' } })
  expect(diagram.textContent).toContain('181 cm × 97 cm')
})

it('names length and width in the size table of the Lisbon table, in both languages', () => {
  const table = language => {
    renderProduct('local-product-2c87b088d9e8', language)
    fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
    return Array.from(document.querySelectorAll('.rd-dim-table tr'), row => Array.from(row.children, cell => cell.textContent)).slice(0, 2)
  }
  expect(table()).toEqual([['Piece', 'L', 'W', 'H'], ['6 seats', '166 cm', '90 cm', '76 cm']])
  expect(document.querySelector('.dimension-request')).toBeNull()
  // The page gives the widths, so it does not leave them to the showroom.
  expect(document.querySelector('.table-finishes p').textContent).not.toContain('width')
  cleanup()
  expect(table('pt')).toEqual([['Peça', 'C', 'L', 'A'], ['6 lugares', '166 cm', '90 cm', '76 cm']])
})

it.each(['glatz-castello-pro', 'teak-carbon-line-kamado-table'])('shows no empty measurements for %s, which has sizes to choose', id => {
  renderProduct(id)
  expect(screen.getByRole('button', { name: 'Specs' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Dimensions' })).toBeNull()
  expect(document.querySelector('.dimension-request')).toBeNull()
  expect(document.body.textContent).not.toContain('See product specification')
})

it.each(loungeSets)('opens %s with its own cover, gallery, copy and proposal', (id, name, _pt, images, en, _ptCopy, extra) => {
  renderProduct(id)
  expect(screen.getByRole('heading', { name, level: 1 })).toBeTruthy()
  expect(screen.getByText(en)).toBeTruthy()
  const photos = document.querySelectorAll('.rd-mobile-gallery-track img')
  // A set with options opens on its first option, the photographed one.
  const gallery = extra.finishes ? extra.finishes[0].images
    : [...new Set([approvedWhitePhoto(id), ...withoutLeftOut(images, approvedWhitePhoto(id))])].filter(Boolean)
  expect(Array.from(photos, photo => photo.getAttribute('src'))).toEqual(gallery.concat(terraceScene(id) || []))
  const link = document.querySelector('.statvs-product-actions a')
  expect(new URL(link.href).searchParams.get('product')).toContain(name)
})

// Bella is made in beige and in dark, with the top in the colour of the cushions. The two are never mixed.
it.each([
  ['reclining sofa set', 'bella-reclining-sofa-set', 'dark', '/product-images/catalogue-white/L05-v2.webp', '-v2'],
  ['two-seater set', 'bella-reclining-sofa-set-dining-set', 'beige', '/product-images/catalogue-white/L06-v2.webp', '-v2'],
])('offers the Bella %s in beige or dark only, cushions and top alike', (_name, id, photographed, cover, revision) => {
  const words = { beige: ['Beige', 'Beige cushions with a beige ceramic top'], dark: ['Dark', 'Dark cushions with a dark ceramic top'] }
  const other = photographed === 'dark' ? 'beige' : 'dark'
  // A link saved while the cushions and the top were separate choices opens the photographed set.
  renderProduct(id + '?finish=beige-dark')
  const main = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(main()).toBe(cover)
  const colour = screen.getByLabelText('Colour')
  expect(Array.from(colour.options, o => o.value)).toEqual([words[photographed][0], words[other][0]])
  for (const name of ['Cushion', 'Table top']) expect(screen.queryByLabelText(name)).toBeNull()
  expect(screen.queryByRole('group', { name: 'Fabric' })).toBeNull()
  expect(document.querySelector('.bespoke-entry')).toBeNull()
  expect(screen.getByText(/no longer available/)).toBeTruthy()
  expect(document.querySelector('.photographed-finish').textContent).toBe(words[photographed][1])
  fireEvent.change(colour, { target: { value: words[other][0] } })
  expect(main()).toBe('/product-images/studio/' + id + '-' + other + '-' + other + revision + '.webp')
  expect(screen.queryByText(/no longer available/)).toBeNull()
  expect(document.querySelector('.photographed-finish').textContent).toBe(words[other][1] + ' · colour preview')
})

// The supplier's older picture of this set has a low table that cannot be raised.
it('shows the Bella two-seater set with its height-adjustable table only', () => {
  const id = 'bella-reclining-sofa-set-dining-set'
  renderProduct(id)
  expect(screen.getByRole('heading', { name: 'Bella Two-Seater Set with Adjustable Table', level: 1 })).toBeTruthy()
  expect(Array.from(document.querySelectorAll('.rd-mobile-gallery-track img'), i => i.getAttribute('src')))
    .toEqual(['/product-images/catalogue-white/L06-v2.webp', '/product-images/terrace/' + id + '-v2.webp'])
  expect(document.body.innerHTML).not.toContain('/product-images/catalog/' + id + '/')
})

it.each(['table', 'chair'])('shows the Bella %s with the photographed set and no unlabelled previews', part => {
  renderProduct('local-product-951bb7c63b93?part=' + part)
  expect(Array.from(document.querySelectorAll('.rd-mobile-gallery-track img'), i => i.getAttribute('src')))
    .toEqual(['/photography/dining/bella-' + part + '-v2.webp', '/product-images/catalogue-photos/bella-dining-1.webp',
      ...(part === 'chair' ? ['/product-images/terrace/bella-dining-armchair.webp'] : []), '/product-images/terrace/local-product-951bb7c63b93-v2.webp'])
})

it('shows the terrace illustration of a table only with the finishes in the picture', () => {
  const pictures = () => Array.from(document.querySelectorAll('.rd-mobile-gallery-track img'), i => i.getAttribute('src'))
  const { unmount } = renderProduct('florida-dining')
  expect(pictures()).toContain('/product-images/terrace/florida-dining-v4.webp')
  unmount()
  renderProduct('florida-dining?frame=P2')
  expect(pictures()).toHaveLength(1)
})

it('opens Seville on the photograph with its footstool', () => {
  renderProduct('seville')
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toBe('/product-images/catalogue-white/B07-v2.webp')
})

it('shows Duna on white by default and offers the supplied lifestyle video separately', () => {
  expect(publicSearchProducts.find(product => product.id === 'duna')?.category).toBe('lounge')
  renderProduct('duna')
  expect(screen.getByRole('heading', { name: 'Duna Lounge Set', level: 1 })).toBeTruthy()
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toBe('/product-images/studio/study-duna-beige.webp')
  const film = document.querySelector('.catalogue-product-film')
  expect(film.open).toBe(false)
  const video = film.querySelector('video')
  expect(video.querySelector('source').getAttribute('src')).toBe('/videos/duna-collection-hero-20261105.mp4')
  expect(video.poster).toContain('/videos/duna-collection-hero-20261105-poster.webp')
  expect(video.controls && !video.autoplay).toBe(true)
})

it.each(['duna', 'duna?frame=Beige', 'duna?frame=Brown'])('opens the Duna set in beige aluminium and keeps the chosen fabric (%s)', async address => {
  const gallery = () => Array.from(document.querySelectorAll('.rd-mobile-gallery-track img'), image => image.getAttribute('src'))
  const press = name => fireEvent.click(screen.getByRole('button', { name, exact: true }))
  const whatsapp = () => decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))
  const beige = ['/product-images/studio/study-duna-beige.webp', terraceScene('duna')]
  renderProduct(address)
  await screen.findByRole('button', { name: 'Sooty', exact: true })
  expect(gallery()).toEqual(beige)
  // The finish it comes with is already chosen, among the others it can be seen in.
  const frames = screen.getByRole('group', { name: 'Frame finish' })
  expect(Array.from(frames.querySelectorAll('button'), button => [button.textContent, button.getAttribute('aria-pressed')]))
    .toEqual([['White', 'false'], ['Charcoal', 'false'], ['Permateak', 'false'], ['Beige', 'true']])
  expect(screen.getByText('Colour study made from the photographs. Check it against a physical sample.')).toBeTruthy()
  expect(whatsapp()).toContain('Frame to confirm: Beige')
  expect(screen.getByRole('link', { name: /Explore bespoke finishes/ }).getAttribute('href')).toContain('frame=Beige')
  press('Sooty')
  expect(gallery()).toEqual(['/product-images/studio/study-duna-beige-sooty-v5.webp', terraceScene('duna')])
  expect(whatsapp()).toContain('Fabric Sooty 3758 · Frame to confirm: Beige')
  press('Reset')
  expect(gallery()).toEqual(beige)
  expect(document.querySelector('main').textContent).not.toContain('Brown')
}, 15000)

it('names the Duna frame in Portuguese', () => {
  renderProduct('duna', 'pt')
  expect(document.querySelector('.frame-choices [aria-pressed=true]').textContent).toBe('Bege')
  expect(screen.getByText('Estudo de cor feito a partir das fotografias. Confirme com uma amostra física.')).toBeTruthy()
})

it.each(['glatz-sombrano-s-plus','glatz-alu-smart','glatz-alu-twist','glatz-castello-pro','glatz-palazzo-noblesse'])('keeps the approved model cover and its original Glatz scenes for %s', (id) => {
  renderProduct(id)
  const gallery = screen.getByRole('region', {name:'Product gallery'})
  const selectedPhoto = () => gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(selectedPhoto()).toBe(parasolPhoto(id))
  fireEvent.click(within(gallery).getByRole('button',{name:/^View photo 2/}))
  expect(selectedPhoto()).toContain('/product-images/glatz/')
})

it('opens Glatz on white and keeps the original outdoor view available', () => {
  renderProduct('glatz-alu-smart')
  const gallery = document.querySelectorAll('.rd-mobile-gallery-track img')
  expect(gallery[0].getAttribute('src')).toBe('/product-images/cards-white-v1/glatz-alu-smart.webp')
  expect(gallery[1].getAttribute('src')).toBe('/product-images/glatz/alu-smart/01.webp')
})

describe('Berlin reference galleries and legacy links', () => {
  it.each(berlinProducts)('uses the approved white photo and retains all studio views for $name', (product) => {
    renderProduct(product.id)
    const gallery = screen.getByRole('region', { name: 'Product gallery' })
    const thumbnails = within(gallery).getAllByRole('button', { name: /View photo/ })
    const photos = [approvedWhitePhoto(product.id), ...product.images, approvedExtraPhoto(product.id), product.settingImage, terraceScene(product.id)].filter(Boolean)
    expect(thumbnails).toHaveLength(photos.length)
    for (let index = 0; index < thumbnails.length; index++) {
      fireEvent.click(thumbnails[index])
      expect(within(gallery).getAllByRole('img', { name: name => name.startsWith(product.name) }).find(image => image.closest('.rd-desktop-main-image')).getAttribute('src')).toBe(photos[index])
    }
    expect(gallery.querySelector(`img[src="${product.heroImage}"]`)).toBeNull()
  })

  it('preserves direct links to the original Berlin armchair view', async () => {
    renderProduct('berlin?view=2&fabric=10040')
    const gallery = await screen.findByRole('region', { name: 'Product gallery' })
    expect(gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/studio/berlin-armchair-nature-grey-v5.webp')
  })

  it.each([...retiredBerlinProductIds])('redirects retired product %s to its collection', async (id) => {
    renderProduct(id)
    expect(await screen.findByRole('heading', { name: 'Berlin collection destination' })).toBeTruthy()
  })
})

describe('product recommendation filters', () => {
  it.each([
    ['corner', 'centre'], ['corner', 'ottoman'],
    ['centre', 'corner'], ['centre', 'ottoman'],
    ['ottoman', 'corner'], ['ottoman', 'centre'],
  ])('opens the Sicily %s recommendation for %s as that individual piece', async (part, next) => {
    const pieces = { corner: 'Sicily Corner Module', centre: 'Sicily Centre Module', ottoman: 'Sicily Ottoman' }
    renderProduct(`sicily-modular-set?part=${part}`)
    const region = await screen.findByRole('list', { name: 'More from this collection' })
    expect(within(region).getAllByRole('link')).toHaveLength(4)
    expect(within(region).getByRole('link', { name: pieces[part], current: true })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Pieces that work together' })).toBeNull()
    fireEvent.click(within(region).getByRole('link', { name: pieces[next], exact: true }))
    expect(await screen.findByRole('heading', { name: pieces[next], level: 1, exact: true })).toBeTruthy()
  })

  it.each(['berlin-modular-sofa', 'florida-dining'])('only recommends current public catalogue products from %s', async (id) => {
    renderProduct(id)
    const heading = await screen.findByRole('heading', { name: 'You may also like' })
    const cards = [...heading.closest('section').querySelectorAll('.rd-product-card')]
    expect(cards.length).toBeGreaterThan(0)
    const names = new Set(publicSearchProducts.map((item) => item.name))
    expect(cards.map((card) => card.querySelector('h3').textContent).filter((name) => !names.has(name))).toEqual([])
  })

  it('does not recommend discontinued Florida chairs or bar stools as dining-table complements', async () => {
    renderProduct('florida-dining')
    const heading = await screen.findByRole('heading', { name: 'You may also like' })
    const region = heading.closest('section')
    expect(within(region).queryByText('Florida Dining Armchair')).toBeNull()
    const names = [...region.querySelectorAll('h3')].map((item) => item.textContent)
    expect(names.some((name) => /bar stool|bar chair/i.test(name))).toBe(false)
  })

  it('does not present detail photos or mixed dining sets as alternative tables', async () => {
    renderProduct('florida-dining')
    const region = (await screen.findByRole('heading', { name: 'You may also like' })).closest('section')
    fireEvent.click(within(region).getByRole('button', { name: 'Tables', exact: true }))
    const names = [...region.querySelectorAll('h3')].map(item => item.textContent)
    expect(names.length).toBeGreaterThan(0)
    expect(names.filter(name => /\b(detail|chairs?|armchairs?|armchiars?)\b/i.test(name))).toEqual([])
  })

  it('filters the Berlin modular sofa recommendations to other modular sofas', async () => {
    renderProduct('berlin-modular-sofa')

    const heading = await screen.findByRole('heading', { name: 'You may also like' })
    const recommendations = heading.closest('section')
    const cornerFilter = within(recommendations).getByRole('button', { name: 'Modular sofas' })
    fireEvent.click(cornerFilter)

    expect(cornerFilter.getAttribute('aria-pressed')).toBe('true')
    const cards = [...recommendations.querySelectorAll('.rd-product-card')]
    expect(cards.length).toBeGreaterThan(0)
    const sourceProducts = publicSearchProducts
    expect(cards.every((card) => {
      const name = card.querySelector('h3')?.textContent
      const source = sourceProducts.find((item) => item.name === name)
      return source && getProductFacets(source).productType.includes('modular')
    })).toBe(true)
    expect(within(recommendations).getByRole('button', { name: 'Clear' })).toBeTruthy()
  })
})

it('opens the separate photographs of the Antigua sofa set as soon as its fabric changes', () => {
  renderProduct('antigua-sofa-pair')
  const gallery = screen.getByRole('region', {name:'Product gallery'})
  const selectedPhoto = () => gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const thumbs = () => within(gallery).getAllByRole('button',{name:/View photo/})
  // One photograph, then the terrace illustration.
  expect(thumbs()).toHaveLength(2)
  expect(selectedPhoto()).toContain('antigua-sofa-pair-1.webp')
  fireEvent.click(screen.getByRole('button',{name:'Nature Grey'}))
  expect(screen.getByRole('button',{name:'Nature Grey'}).getAttribute('aria-pressed')).toBe('true')
  expect(new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product')).toContain('Nature Grey')
  expect(thumbs()).toHaveLength(2)
  expect(selectedPhoto()).toContain('antigua-sofa-pair-4.webp')
  expect(screen.getByRole('link',{name:/Explore bespoke finishes/}).getAttribute('href')).toContain('sample=Nature%20Grey')
  fireEvent.click(thumbs()[1])
  expect(selectedPhoto()).toContain('antigua-sofa-pair-5.webp')
  fireEvent.click(screen.getByRole('button',{name:'Lead Chiné'}))
  expect(selectedPhoto()).toContain('antigua-sofa-pair-1.webp')
})

it('keeps the chosen Sicily module and fabric in sync with all four links, even after browsing other photos', () => {
  renderProduct('sicily-modular-set?part=centre')
  const image = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const pieces = () => within(screen.getByRole('list', { name: 'More from this collection' })).getAllByRole('link')
  fireEvent.click(screen.getByRole('button', { name: /^View photo 3/ }))
  const lead = screen.getByRole('button', { name: 'Lead Chiné' })
  lead.focus()
  fireEvent.click(lead)
  expect(document.activeElement).toBe(lead)
  expect(image()).toContain('sicily-centre-lead-chine')
  expect(pieces().map(link => link.querySelector('img').getAttribute('src'))).toEqual([
    '/product-images/studio/sicily-lead-chine-v5.webp',
    '/product-images/studio/sicily-centre-lead-chine-v5.webp',
    '/product-images/studio/sicily-ottoman-lead-chine-v5.webp',
    '/product-images/studio/study-sicily-chaise-lead-chine-v5.webp',
  ])
  for (const link of pieces()) expect(new URL(link.href).searchParams.get('fabric')).toBe('3756')
  fireEvent.click(pieces()[3])
  expect(image()).toContain('study-sicily-chaise-lead-chine')
  fireEvent.click(screen.getByRole('button', { name: 'Lungo 002' }))
  expect(image()).toContain('study-sicily-chaise-lungo-002')
  for (const link of pieces()) expect(link.querySelector('img').getAttribute('src')).toContain('lungo-002')
  fireEvent.click(pieces()[2])
  expect(image()).toContain('sicily-ottoman-lungo-002')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sicily Ottoman')
})

it.each([
  ['orlando-dining-armchair', 'orland-dining-set'],
  ['zanzibar-dining-armchair', 'zanzibar-dinning'],
  ['laguna-dining-chair', 'laguna-dining-set'],
])('opens the actual fabric study for %s on a click and via a direct link', (id, study) => {
  const image = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  renderProduct(id)
  const original = image()
  fireEvent.click(screen.getByRole('button', { name: 'Sooty' }))
  expect(image()).toContain(`study-${study}-sooty`)
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(image()).toBe(original)
  cleanup()
  renderProduct(id + '?fabric=10040')
  expect(image()).toContain(`study-${study}-nature-grey`)
})

it('uses the intact Berlin Nature Grey original instead of a damaged transparent overlay', () => {
  renderProduct('berlin-nature-grey-set')
  const all = [...document.querySelectorAll('.rd-mobile-gallery-track img')]
  expect(all).toHaveLength(3)
  expect(all[2].getAttribute('src')).toBe(terraceScene('berlin-nature-grey-set'))
  const images = all.slice(0, 2)
  for (const [index, img] of images.entries()) {
    expect(img.getAttribute('src')).toBe('/product-images/collection-originals/berlin-nature-grey-set-' + ['1', '2-v2'][index] + '.webp')
    expect(img.getAttribute('srcset')).not.toContain('/studio/')
    expect(img.hasAttribute('data-product-white-reference')).toBe(true)
  }
})

it('keeps the angle when a Lisbon chair changes between the two finishes photographed the same way', () => {
  renderProduct('lisbon-dining-armchair')
  const image = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const pick = name => fireEvent.change(screen.getByLabelText('Cushion'), {target:{value:name}})
  expect(image()).toContain('white-brown-taupe-1.webp')
  pick('White')
  expect(image()).toContain('white-brown-white-front-v2.webp')
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[1])
  expect(image()).toContain('white-brown-white-1.webp')
  pick('Taupe')
  expect(image()).toContain('white-brown-taupe-2.webp')
  pick('White')
  expect(image()).toContain('white-brown-white-1.webp')
})

it('offers every Lisbon length while the picture stays on the 226 cm preview of the chosen finish', () => {
  renderProduct('local-product-2c87b088d9e8')
  const src = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const product = () => new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product')
  expect(src()).toContain('/studio/table-lisbon-226-PW1-snow-mountain-v4.webp')
  fireEvent.click(screen.getByRole('button', {name:'Armani Grey',exact:true}))
  expect(src()).toContain('/studio/table-lisbon-226-PW1-armani-grey-v4.webp')
  for (const [length, seats] of [['166 cm', 6], ['284 cm', 10], ['226 cm', 8]]) {
    fireEvent.click(screen.getByRole('button', {name:length + ' ' + seats + ' seats'}))
    expect(src()).toContain('/studio/table-lisbon-226-PW1-armani-grey-v4.webp')
    expect(product()).toContain(length)
  }
  fireEvent.click(screen.getByRole('button', {name:'White',exact:true}))
  expect(src()).toContain('/studio/table-lisbon-226-P2-armani-grey-v4.webp')
  expect(product()).toContain('Armani Grey')
})

it('keeps both table finishes when they are chosen in quick succession', () => {
  renderProduct('local-product-2c87b088d9e8')
  const src = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const frame = screen.getByRole('button', {name:'White',exact:true})
  const top = screen.getByRole('button', {name:'Beige Cement',exact:true})
  // Two clicks before React renders again: the second must not undo the first.
  act(() => { frame.click(); top.click() })
  expect(src()).toContain('/studio/table-lisbon-226-P2-beige-cement-v4.webp')
})

it('offers Laguna finishes on the set\'s table view only, always showing the finish preview', () => {
  renderProduct('local-product-7bd1a805d19d')
  expect(screen.queryByRole('button', {name:'Armani Grey',exact:true})).toBeNull()
  cleanup()
  renderProduct('local-product-7bd1a805d19d?part=table')
  const src = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(src()).toContain('/studio/table-laguna-P1-snow-mountain-v2.webp')
  // The illustration's dark top is not one of the ceramic options.
  expect([...document.querySelectorAll('img')].some(img => img.getAttribute('src')?.includes('/photography/dining/laguna-table'))).toBe(false)
  fireEvent.click(screen.getByRole('button', {name:'Armani Grey',exact:true}))
  expect(src()).toContain('/studio/table-laguna-P1-armani-grey-v2.webp')
  fireEvent.click(screen.getByRole('button', {name:'Permateak',exact:true}))
  expect(src()).toContain('/studio/table-laguna-PW1-armani-grey-v2.webp')
  expect(new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product')).toContain('Armani Grey')
})

it.each([
  ['bella-dining-table', '/photography/dining/bella-table-v2.webp', 'Beige ceramic top', 'Dark ceramic top'],
  ['bella-dining-armchair', '/photography/dining/bella-chair-v2.webp', 'Beige cushions', 'Dark cushions'],
])('offers %s in beige or dark, and says that its first picture was drawn', async (id, cover, beige, dark) => {
  renderProduct(id)
  const main = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(main()).toBe(cover)
  expect(screen.queryByText(/^AI illustration\./)).toBeNull()
  expect(screen.getByRole('status').textContent).toBe(beige)
  // The photograph of the set is not an illustration.
  fireEvent.click(screen.getByRole('button', { name: /^View photo 2/ }))
  expect(main()).toContain('bella-dining-1')
  expect(screen.queryByText(/^AI illustration\./)).toBeNull()
  fireEvent.change(screen.getByLabelText('Colour'), { target: { value: 'Dark' } })
  expect(main()).toContain('-dark-dark')
  expect(screen.getByRole('status').textContent).toBe(dark + ' · colour preview')
  await act(async () => {})
})

it('shows the round table alone, with no top to choose', async () => {
  renderProduct('round-dining-table')
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/catalogue-photos/round-dining-table-1')
  expect(screen.queryByRole('combobox', { name: 'Top' })).toBeNull()
  expect(screen.queryByText(/^AI illustration\./)).toBeNull()
  await act(async () => {})
})

it('offers no fabric on the Reno bar chairs, sold in Lead Chiné, nor on a table', async () => {
  const src = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  for (const address of ['reno-bar-chair?fabric=3758', 'local-product-3bc4a92b4f03']) {
    renderProduct(address)
    await act(async () => {})
    expect(screen.queryByRole('button', {name:/^(Lead Chiné|Sooty|Nature Grey)/})).toBeNull()
    // The materials page would offer every fabric.
    if (address.includes('reno-bar-chair')) expect(screen.queryByRole('link', {name:'Explore bespoke finishes'})).toBeNull()
    // Neither the green photographs nor the black and brown previews.
    expect(document.body.textContent).not.toContain('Photographed fabric')
    expect(document.body.textContent.includes('Fabric · Lead Chiné · 3756 · Colour is approximate')).toBe(!address.includes('3bc4a92b4f03'))
    expect(document.body.innerHTML).not.toMatch(/reno-bar-set-[12]|reno-chair|terrace\/local-product-c014dbcbcb5b(-w\d+)?\.webp|c014dbcbcb5b-(sooty|nature)/)
    cleanup()
  }
  for (const [id, table] of [['round-dining-table', 'round-dining-table-1-v2'], ['local-product-3bc4a92b4f03', 'reno-bar-set-4-v2']]) {
    renderProduct(id + '?fabric=3756')
    expect(src()).toContain(table)
    await act(async () => {})
    expect(screen.queryByRole('button', {name:/Lead Chiné/})).toBeNull()
    cleanup()
  }
})

it('passes the chosen table length to the bespoke request', () => {
  renderProduct('local-product-2c87b088d9e8?size=ABA09.0004')
  const bespoke = () => screen.getByRole('link',{name:/Explore bespoke finishes/}).getAttribute('href')
  expect(bespoke()).toContain('size=ABA09.0004')
  cleanup()
  // A table with one size has nothing to pass on.
  renderProduct('side-table-tray')
  expect(bespoke()).not.toContain('size=')
})

const Address = () => <output data-testid="address">{useLocation().search}</output>
const renderWithAddress = (id) => render(
  <MemoryRouter initialEntries={['/en/product/' + id]}>
    <AuthProvider><FavoritesProvider>
      <Routes><Route path="/en/product/:id" element={<><ProductDetail /><Address /></>} /></Routes>
    </FavoritesProvider></AuthProvider>
  </MemoryRouter>,
)
const pressedSize = () => document.querySelector('button[aria-pressed="true"][data-size]')?.dataset.size

it('keeps the chosen size in the address, the photograph and the open tab', () => {
  const kamado = 'teak-carbon-line-kamado-table'
  renderWithAddress(kamado)
  expect(pressedSize()).toBe('DRA5557')
  fireEvent.click(screen.getByRole('button', { name: 'Materials' }))
  fireEvent.click(screen.getByRole('button', { name: /70 cm Kamado table/ }))
  expect(pressedSize()).toBe('DRA5558')
  expect(screen.getByRole('button', { name: 'Materials' }).className).toContain('active')
  const address = screen.getByTestId('address').textContent
  expect(address).toContain('size=DRA5558')
  cleanup()
  renderWithAddress(kamado + address)
  expect(pressedSize()).toBe('DRA5558')
  cleanup()
  renderWithAddress(kamado + '?size=xyz')
  expect(pressedSize()).toBe('DRA5557')
})

it('still changes the table length, its photograph and its reference together', () => {
  renderWithAddress('local-product-2c87b088d9e8')
  fireEvent.click(screen.getByRole('button', { name: /284/ }))
  expect(screen.getByTestId('address').textContent).toContain('ABA09.0004')
  expect(new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product')).toContain('ABA09.0004')
})

it('keeps the photographed Tray frame and angles together in a bespoke request', () => {
  renderProduct('side-table-tray?frame=Permateak')
  const gallery = screen.getByRole('region', {name:'Product gallery'})
  const selectedPhoto = () => gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(selectedPhoto()).toContain('side-table-tray-5.webp')
  for (const [index,finish] of ['White','Charcoal','Permateak'].entries()) {
    fireEvent.click(screen.getByRole('button',{name:finish}))
    expect(selectedPhoto()).toContain('side-table-tray-'+(2*index+1)+'.webp')
    fireEvent.click(within(gallery).getByRole('button',{name:/^View photo 2/}))
    expect(selectedPhoto()).toContain('side-table-tray-'+(2*index+2)+'.webp')
    expect(screen.getByRole('link',{name:/Explore bespoke finishes/}).getAttribute('href')).toContain('frame='+finish)
    expect(screen.getByText('Photographed finish')).toBeTruthy()
  }
  fireEvent.click(screen.getByRole('button',{name:'Beige'}))
  expect(selectedPhoto()).toContain('/studio/study-side-table-tray-beige-1-v2.webp')
  fireEvent.click(within(gallery).getByRole('button',{name:/^View photo 2/}))
  expect(selectedPhoto()).toContain('/studio/study-side-table-tray-beige-2-v3.webp')
  expect(screen.getByText('Colour study made from the photographs. Check it against a physical sample.')).toBeTruthy()
  expect(screen.queryByText('Photographed finish')).toBeNull()
})

const openThumb = () => document.querySelector('.rd-thumbs [aria-pressed="true"]').getAttribute('aria-label').split(',')[0]

it.each([
  ['sicily-modular-set?part=centre', 'View photo 2'],
  ['sicily-modular-set?part=ottoman', 'View photo 3'],
  ['berlin?view=2', 'View photo 3'],
])('opens %s on its own picture, without showing another one first', (address, picture) => {
  const watcher = new MutationObserver(() => {})
  watcher.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['src'], attributeOldValue: true })
  renderProduct(address)
  const earlier = watcher.takeRecords().filter(record => record.target.closest('.rd-desktop-main-image')).map(record => record.oldValue)
  watcher.disconnect()
  const main = document.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(openThumb()).toBe(picture)
  expect(earlier.filter(src => src !== main)).toEqual([])
})

it('starts afresh when another module is opened from the page', () => {
  renderProduct('sicily-modular-set?part=ottoman')
  const openTab = () => document.querySelector('.rd-tab-btn.active').textContent
  fireEvent.click(screen.getByRole('button', { name: /^View photo 1/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
  expect([openThumb(), openTab()]).toEqual(['View photo 1', 'Dimensions'])
  fireEvent.click(screen.getByRole('link', { name: 'Sicily Centre Module' }))
  expect([openThumb(), openTab()]).toEqual(['View photo 2', 'Specs'])
})

it('keeps the open tab while fabrics are tried on another photograph', async () => {
  renderProduct('sicily-modular-set')
  fireEvent.click(screen.getByRole('button', { name: /^View photo 3/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Dimensions' }))
  for (const fabric of await screen.findAllByRole('button', { name: /^(Savane Whisper|Lungo 002|Lead Chiné)$/ })) {
    fireEvent.click(fabric)
    expect(fabric.getAttribute('aria-pressed')).toBe('true')
    expect([openThumb(), document.querySelector('.rd-tab-btn.active').textContent]).toEqual(['View photo 3', 'Dimensions'])
  }
})

it('keeps both of two choices made before the page is drawn again', async () => {
  const read = vi.fn()
  const Reader = () => { read(useLocation().search); return null }
  render(<MemoryRouter initialEntries={['/en/product/gibraltar']}><AuthProvider><FavoritesProvider><Reader /><Routes>
    <Route path="/en/product/:id" element={<ProductDetail />} /></Routes></FavoritesProvider></AuthProvider></MemoryRouter>)
  const fabric = (await screen.findAllByRole('button')).find(button => button.closest('.colour-product-picker') && button.hasAttribute('aria-pressed'))
  const frame = screen.getAllByRole('button').find(button => !button.closest('.colour-product-picker') && button.getAttribute('aria-pressed') === 'false' && /Charcoal|White/.test(button.textContent + button.getAttribute('aria-label')))
  act(() => { fabric.click(); frame.click() })
  expect([...new URLSearchParams(read.mock.lastCall[0]).keys()].sort()).toEqual(expect.arrayContaining(['fabric', 'frame']))
})

it('leads from the related pieces to the category of the product', () => {
  for (const [id, category] of [['berlin', 'lounge'], ['athens', 'sun-loungers'], ['laguna-dining-table', 'dining']]) {
    if (!publicSearchProducts.some(product => product.id === id)) continue
    renderProduct(id)
    expect(screen.getByRole('link', { name: 'View all' }).getAttribute('href')).toBe(`/en/products/${category}/`)
    cleanup()
  }
})

it('offers only photographed Lisbon combinations and links to the selected finish', () => {
  renderProduct('lisbon-dining-armchair')
  const pick = (label,value) => fireEvent.change(screen.getByLabelText(label),{target:{value}})
  pick('Frame','Permateak')
  expect(within(screen.getByLabelText('Rope')).queryByText('Grey')).toBeNull()
  pick('Rope','White')
  pick('Cushion','White')
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('permateak-white-white-1.webp')
  expect(document.querySelector('.bespoke-entry').getAttribute('href')).toContain('finish=permateak-white-white')
  pick('Frame','Old Grey')
  expect(within(screen.getByLabelText('Rope')).queryByText('Brown')).toBeNull()
})

it.each([
  ['bali', 'Sun lounger with a thick cushion and a reclining back. Choose the single or the double, which has one wide cushion.'],
  ['oxford', 'Shown with a parasol. Ask the showroom what is included.'],
])('describes what the photograph of %s shows', (id, text) => {
  renderProduct(id)
  expect(screen.getByText(text)).toBeTruthy()
})

it('leaves the size numbers of a parasol and the doubtful fabric count off the page', () => {
  renderProduct('glatz-palazzo-noblesse')
  expect(document.querySelectorAll('[data-size]').length).toBeGreaterThan(5)
  expect(document.body.textContent).not.toMatch(/PALAZZO-NOBLESSE-\d|Fabric quality/)
})
