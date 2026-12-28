import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, expect, it } from 'vitest'
import App from '../App'
import AmbientPhoto from '../components/AmbientPhoto'
import SearchPanel from '../components/SearchPanel'
import { AuthProvider } from '../context/AuthContext'
import { FavoritesProvider } from '../FavoritesContext'
import { illustratedPhotos, isIllustration } from './illustratedPhotos'
import { fabrics } from './fabrics'
import { publicSearchProducts } from './productCatalog'
import { baseFrames } from '../colour-preview/variants'
import { currentPhoto, fabricCode } from '../utils/terrace'
import { pageProduct } from './productPages'
import { isIllustrated } from '../utils/productList'
import { productThumbnail } from '../utils/productThumbnail'

const slow = { timeout: 10000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const fabricCodes = fabrics.map(({ name }) => fabricCode(name))
const picture = box => new URL(box.querySelector('img').getAttribute('src'), 'https://statusconcept.site').pathname
const expectNoLabel = box => expect(box.innerHTML).not.toMatch(/\b(?:AI|IA)\b/i)
const expectUnlabelledPictures = boxes => {
  // Keep the illustrated pictures themselves present while omitting their provenance from the UI.
  expect(boxes.some(box => isIllustration(picture(box)))).toBe(true)
  boxes.forEach(expectNoLabel)
}

// The page draws the enlarged photograph in a dialog, which the test browser does not have.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true }
  HTMLDialogElement.prototype.close ??= function close() { this.open = false }
})
afterEach(cleanup)

it('lists only pictures that are in the repository, once each', () => {
  expect(new Set(illustratedPhotos).size).toBe(illustratedPhotos.length)
  for (const picture of illustratedPhotos) expect(existsSync('public' + picture), picture).toBe(true)
})

it('retains the internal provenance for every piece whose page opens on an AI picture', () => {
  // The kitchens carry the mark in their own data.
  const drawn = publicSearchProducts.filter(({ category }) => category !== 'kitchen').filter(({ id }) => {
    const { publishedCorrection, images = [], settingImage } = pageProduct(id) || {}
    return publishedCorrection && images[0] !== settingImage
  })
  expect(drawn.map(({ id }) => id)).toContain('bali')
  for (const product of drawn) expect(isIllustrated(product), product.id).toBe(true)
})

it.each(['en', 'pt'])('omits generation labels from both views of the piece (%s)', async lang => {
  open(`/${lang}/product/bella-dining-table`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expect(isIllustration(picture(document.querySelector('.rd-desktop-main-image')))).toBe(true)
  expectNoLabel(document.querySelector('main'))
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[1])
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/catalogue-photos/bella-dining-1')
  expectNoLabel(document.querySelector('main'))
})

it('keeps the maker alone on the card of a parasol', async () => {
  open('/en/products/shade')
  await screen.findByRole('heading', { level: 1 }, slow)
  const labels = [...document.querySelectorAll('main .rd-product-cat')].map(label => label.textContent)
  expect(labels.length).toBeGreaterThan(0)
  expect(new Set(labels)).toEqual(new Set(['Glatz']))
})

it.each(['en', 'pt'])('names kitchen ranges on cards just as the picker does (%s)', async lang => {
  open(`/${lang}/products/outdoor-kitchens`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const names = selector => new Set([...document.querySelectorAll(selector)].map(label => label.textContent))
  const ranges = names('.kitchen-ranges a span')
  expect(ranges.size).toBe(3)
  expect(names('main .rd-product-cat')).toEqual(ranges)
})

it.each(['en', 'pt'])('omits generation labels from dining cards (%s)', async lang => {
  open(`/${lang}/products/dining`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const bella = publicSearchProducts.find(({ id }) => id === 'bella-dining-table')
  expect(illustratedPhotos).toContain(productThumbnail(bella))
  const cards = [...document.querySelectorAll('main .rd-card-link')].map(link => link.closest('article, li, .rd-card'))
  expectUnlabelledPictures(cards)
})

it.each([
  ['en', 'dining', 'bella', false], ['pt', 'dining', 'bella', false], ['en', 'lounge', 'tokyo', true],
  ['pt', 'sun-loungers', 'bali', true], ['en', 'lounge', 'berlin', false],
])('omits generation labels from the main image and strip (%s %s %s)', async (lang, category, collection, large) => {
  open(`/${lang}/products/${category}?collection=${collection}`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const figure = document.querySelector('.collection-photo')
  expect(isIllustration(picture(figure))).toBe(large)
  expectNoLabel(figure)
  expectNoLabel(document.querySelector('.collection-pieces'))
})

it.each(['', '&view=list'])('omits generation labels from collection cards%s', async view => {
  open('/en/products/lounge?sort=featured' + view)
  await screen.findByRole('heading', { level: 1 }, slow)
  const cards = [...document.querySelectorAll('main .rd-card-link[href*="collection="]')].map(link => link.closest('article'))
  expect(cards.length).toBeGreaterThan(5)
  // The picture under the pointer is made with AI. The list has none.
  cards.forEach(card => fireEvent.pointerEnter(card))
  const settings = [...document.querySelectorAll('main .rd-product-ambient img')]
  expect(settings).toHaveLength(view ? 0 : cards.length)
  for (const setting of settings) expect(isIllustration(setting.getAttribute('src'))).toBe(true)
  cards.forEach(expectNoLabel)
})

it.each(['en', 'pt'])('omits generation labels in the suggestions of a product (%s)', async lang => {
  open(`/${lang}/product/bella-dining-table`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expectUnlabelledPictures([...document.querySelectorAll('.related-link')])
})

it.each(['en', 'pt'])('omits generation labels in search results (%s)', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/`]}><SearchPanel open onClose={() => {}} /></MemoryRouter>)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'bella' } })
  await waitFor(() => expect(document.querySelectorAll('.site-search-product-copy').length).toBeGreaterThan(1), slow)
  expectUnlabelledPictures([...document.querySelectorAll('.site-search-product-copy')].map(copy => copy.parentElement).filter(card => card.querySelector('img')))
})

it.each(['en', 'pt'])('omits generation labels in the saved pieces (%s)', async lang => {
  localStorage.setItem('status_concept_favorites', JSON.stringify(['bella-dining-table', 'berlin'].map(id => publicSearchProducts.find(product => product.id === id)).map(({ id, name, img }) => ({ id, name, img }))))
  render(<MemoryRouter initialEntries={[`/${lang}/favorites`]}><AuthProvider><FavoritesProvider><App /></FavoritesProvider></AuthProvider></MemoryRouter>)
  await waitFor(() => expect(document.querySelectorAll('.terrace-line')).toHaveLength(2), slow)
  expectUnlabelledPictures([...document.querySelectorAll('.terrace-line')])
  localStorage.clear()
})

it.each(['en', 'pt'])('omits generation labels on the setting that covers a card under the pointer (%s)', async lang => {
  open(`/${lang}/products/lounge`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const settings = [...document.querySelectorAll('.rd-product-ambient')]
  for (const setting of settings) fireEvent.pointerEnter(setting.closest('article'))
  expectUnlabelledPictures(settings)
})

it('says nothing on a photograph that covers a card', () => {
  const { container } = render(<article><AmbientPhoto src="/product-images/studio/base-sicily.webp" /></article>)
  fireEvent.pointerEnter(container.firstChild)
  expect(picture(container)).toBe('/product-images/studio/base-sicily.webp')
  expect(container.textContent).toBe('')
})

it('counts every frame, fabric and colour tried on a picture of the list', () => {
  // The Celia is only drawn in the lists: its page and its colours come from photographs.
  const drawn = publicSearchProducts.filter(product => isIllustrated(product) && !product.id.includes('celia-dining'))
  const tried = drawn.flatMap(({ id }) => ['', '&finish=double', '&finish=dark-dark'].flatMap(finish => ['', ...fabricCodes].flatMap(fabric =>
    ['', ...baseFrames].map(frame => currentPhoto({ id, route: `/product/${id}?fabric=${fabric}&frame=${encodeURIComponent(frame)}${finish}` })))))
  const studio = tried.filter(image => image.includes('/studio/'))
  expect(new Set(studio).size).toBeGreaterThan(20)
  for (const image of studio) expect(isIllustration(image), image).toBe(true)
})

it.each(['en', 'pt'])('omits generation labels from the enlarged photograph and finishes library (%s)', async lang => {
  open(`/${lang}/product/bali`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const opener = document.querySelector('.rd-desktop-main-image button') || document.querySelector('.rd-desktop-main-image')
  fireEvent.click(opener)
  const viewer = await waitFor(() => { const box = document.querySelector('.viewer-name'); expect(box).toBeTruthy(); return box }, slow)
  expect(viewer.textContent).toMatch(/Bali/)
  expectNoLabel(viewer)
  cleanup()
  open(`/${lang}/fabric-library?piece=bella-dining-armchair&finish=dark-dark`)
  const palette = await waitFor(() => { const box = document.querySelector('.palette-photo'); expect(box).toBeTruthy(); return box }, slow)
  expectUnlabelledPictures([palette])
})

it.each(['en', 'pt'])('retains the chosen finish on the page and in the library without a generation label (%s)', async lang => {
  const choice = 'bella-dining-armchair?finish=dark-dark'
  expect(isIllustration(currentPhoto({ id: 'bella-dining-armchair', route: '/product/' + choice }))).toBe(true)
  open(`/${lang}/product/${choice}`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expect(picture(document.querySelector('.rd-desktop-main-image'))).toContain('dark-dark')
  expectNoLabel(document.querySelector('.rd-detail-layout'))
  cleanup()
  open(`/${lang}/fabric-library?piece=${choice.replace('?', '&')}`)
  const palette = await waitFor(() => { const box = document.querySelector('.palette-photo'); expect(box).toBeTruthy(); return box }, slow)
  expect(picture(palette)).toContain('dark-dark')
  expectNoLabel(palette)
})
