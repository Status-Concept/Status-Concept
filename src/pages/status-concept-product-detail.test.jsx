import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets } from '../data/productTaxonomy'
import { berlinProducts, retiredBerlinProductIds } from '../data/berlinCollection'
import { approvedExtraPhoto, approvedWhitePhoto } from '../data/approvedWhitePhotos'
import { loungeSets } from '../data/loungeSets'
import ProductDetail from './status-concept-product-detail'

const renderProduct = (id) => render(
  <MemoryRouter initialEntries={[`/en/product/${id}`]}>
    <AuthProvider><FavoritesProvider>
      <Routes>
        <Route path="/en/product/:id" element={<ProductDetail />} />
        <Route path="/en/products" element={<h1>Berlin collection destination</h1>} />
      </Routes>
    </FavoritesProvider></AuthProvider>
  </MemoryRouter>,
)

afterEach(cleanup)

it.each(loungeSets)('opens %s with its own cover, gallery, copy and proposal', (id, name, _pt, images, en) => {
  renderProduct(id)
  expect(screen.getByRole('heading', { name, level: 1 })).toBeTruthy()
  expect(screen.getByText(en)).toBeTruthy()
  const photos = document.querySelectorAll('.rd-mobile-gallery-track img')
  expect(Array.from(photos, photo => photo.getAttribute('src'))).toEqual([approvedWhitePhoto(id), ...images])
  const link = document.querySelector('.statvs-product-actions a')
  expect(new URL(link.href).searchParams.get('product')).toContain(name)
})

it('lists Duna and opens its product page with the supplied hero video', () => {
  expect(publicSearchProducts.find(product => product.id === 'duna')?.category).toBe('lounge')
  renderProduct('duna')
  expect(screen.getByRole('heading', { name: 'Duna', level: 1 })).toBeTruthy()
  const video = document.querySelector('.collection-hero-banner video')
  expect(video?.querySelector('source').getAttribute('src')).toBe('/videos/duna-collection-hero-20261105.mp4')
  expect(document.querySelector('.rd-main-photo img')?.getAttribute('src')).toBe('/product-images/catalogue-white/duna.webp')
  expect(video.poster).toContain('/videos/duna-collection-hero-20261105-poster.jpg')
  expect(video.muted && video.loop && video.autoplay).toBe(true)
})

it('opens Glatz on white and keeps the original outdoor view available', () => {
  renderProduct('glatz-alu-smart')
  const gallery = document.querySelectorAll('.rd-mobile-gallery-track img')
  expect(gallery[0].getAttribute('srcset')).toContain('/studio/photo-glatz-alu-smart-1')
  expect(gallery[1].getAttribute('src')).toBe('/product-images/glatz/alu-smart/01.webp')
})

it('shows all four original Macau photos in one product gallery', () => {
  renderProduct('macau-lounge')
  const gallery = screen.getByRole('region', { name: 'Product gallery' })
  const thumbnails = within(gallery).getAllByRole('button', { name: /View image/ })
  expect(thumbnails).toHaveLength(4)
  for (const [index, name] of ['sofa', 'setting-white', 'setting-grey', 'detail'].entries()) {
    fireEvent.click(thumbnails[index])
    expect(within(gallery).getByRole('img', { name: 'Macau Lounge', exact: true }).getAttribute('src'))
      .toBe(`/product-images/macau-original/${name}.webp`)
  }
  expect(screen.queryByText('Macau Lounge Collection')).toBeNull()
})

describe('Berlin reference galleries and legacy links', () => {
  it.each(berlinProducts)('uses the approved white photo and retains all studio views for $name', (product) => {
    renderProduct(product.id)
    const gallery = screen.getByRole('region', { name: 'Product gallery' })
    const thumbnails = within(gallery).getAllByRole('button', { name: /View image/ })
    const photos = [approvedWhitePhoto(product.id), ...product.images, approvedExtraPhoto(product.id)].filter(Boolean)
    expect(thumbnails).toHaveLength(photos.length)
    for (let index = 0; index < thumbnails.length; index++) {
      fireEvent.click(thumbnails[index])
      expect(within(gallery).getByRole('img', { name: product.name, exact: true }).getAttribute('src')).toBe(photos[index])
    }
    expect(gallery.querySelector(`img[src="${product.heroImage}"]`)).toBeNull()
  })

  it('preserves direct links to the original Berlin armchair view', async () => {
    renderProduct('berlin?view=2&fabric=10040')
    const gallery = await screen.findByRole('region', { name: 'Product gallery' })
    expect(gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/berlin-catalogue/armchair-studio.webp')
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
    const region = (await screen.findByRole('heading', { name: 'Pieces that work together' })).closest('section')
    expect(within(region).queryByRole('heading', { name: pieces[part], exact: true })).toBeNull()
    for (const [key, name] of Object.entries(pieces)) {
      if (key === part) continue
      expect(within(region).getByRole('link', { name: `View ${name}`, exact: true })).toBeTruthy()
    }
    fireEvent.click(within(region).getByRole('link', { name: `View ${pieces[next]}`, exact: true }))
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
    fireEvent.click(within(region).getByRole('button', { name: 'Table', exact: true }))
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

it('switches the Antigua pair between verified galleries and carries the finish into the quote', () => {
  renderProduct('antigua-sofa-pair')
  const gallery = screen.getByRole('region', {name:'Product gallery'})
  const selectedPhoto = () => gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')
  const thumbs = () => within(gallery).getAllByRole('button',{name:/View image/})
  expect(thumbs()).toHaveLength(3)
  fireEvent.click(thumbs()[2])
  expect(selectedPhoto()).toContain('antigua-sofa-pair-3.webp')
  fireEvent.click(screen.getByRole('button',{name:'Nature Grey'}))
  expect(thumbs()).toHaveLength(2)
  expect(selectedPhoto()).toContain('antigua-sofa-pair-4.webp')
  expect(screen.getByRole('link',{name:/Explore bespoke finishes/}).getAttribute('href')).toContain('sample=Nature%20Grey')
  fireEvent.click(thumbs()[1])
  expect(selectedPhoto()).toContain('antigua-sofa-pair-5.webp')
  fireEvent.click(screen.getByRole('button',{name:'Lead Chiné'}))
  expect(selectedPhoto()).toContain('antigua-sofa-pair-1.webp')
})

it('keeps the photographed Tray frame and angles together in a bespoke request', () => {
  renderProduct('side-table-tray?frame=Permateak')
  const gallery = screen.getByRole('region', {name:'Product gallery'})
  const selectedPhoto = () => gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')
  expect(selectedPhoto()).toContain('side-table-tray-5.webp')
  for (const [index,finish] of ['White','Charcoal','Permateak'].entries()) {
    fireEvent.click(screen.getByRole('button',{name:finish}))
    expect(selectedPhoto()).toContain('side-table-tray-'+(2*index+1)+'.webp')
    fireEvent.click(within(gallery).getByRole('button',{name:'View image 2'}))
    expect(selectedPhoto()).toContain('side-table-tray-'+(2*index+2)+'.webp')
    expect(screen.getByRole('link',{name:/Explore bespoke finishes/}).getAttribute('href')).toContain('frame='+finish)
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
