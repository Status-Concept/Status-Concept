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
const words = { en: 'AI illustration', pt: 'Ilustração IA' }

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

it('says so on the card of every piece whose page opens on an AI picture', () => {
  // The kitchens carry the mark in their own data.
  const drawn = publicSearchProducts.filter(({ category }) => category !== 'kitchen').filter(({ id }) => {
    const { publishedCorrection, images = [], settingImage } = pageProduct(id) || {}
    return publishedCorrection && images[0] !== settingImage
  })
  expect(drawn.map(({ id }) => id)).toContain('bali')
  for (const product of drawn) expect(isIllustrated(product), product.id).toBe(true)
})

it.each(['en', 'pt'])('says so on the page while the AI picture is shown, and not on the photograph (%s)', async lang => {
  open(`/${lang}/product/bella-dining-table`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const label = () => [...document.querySelectorAll('main .rd-lede')].some(line => line.textContent.startsWith(words[lang] + '.'))
  expect(label()).toBe(true)
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[1])
  expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/catalogue-photos/bella-dining-1')
  expect(label()).toBe(false)
})

it('keeps the maker on the card of a parasol with an AI picture', async () => {
  open('/en/products/shade')
  await screen.findByRole('heading', { level: 1 }, slow)
  const labels = [...document.querySelectorAll('main .rd-product-cat')].map(label => label.textContent)
  expect(labels.length).toBeGreaterThan(0)
  for (const label of labels) expect(['Glatz', words.en + ' · Glatz']).toContain(label)
  expect(labels).toContain(words.en + ' · Glatz')
})

it.each(['en', 'pt'])('says so on the card of a piece with an AI picture, and on no card with a photograph (%s)', async lang => {
  open(`/${lang}/products/dining`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const dining = publicSearchProducts.filter(({ category }) => category === 'dining')
  const drawn = dining.filter(product => illustratedPhotos.includes(productThumbnail(product)))
  expect(drawn.map(({ id }) => id)).toContain('round-dining-table')
  const cards = [...document.querySelectorAll('main .rd-card-link')].map(link => ({
    name: link.textContent, says: link.closest('article, li, .rd-card').textContent.includes(words[lang]),
  }))
  const nameOf = product => (lang === 'pt' && product.ptName) || product.name
  for (const product of dining) {
    const card = cards.find(({ name }) => name === nameOf(product))
    if (card) expect(card.says, product.id).toBe(drawn.includes(product))
  }
  expect(cards.filter(({ says }) => says).length).toBeGreaterThan(0)
})

const picture = box => new URL(box.querySelector('img').getAttribute('src'), 'https://statusconcept.site').pathname

it.each([
  ['en', 'dining', 'bella', true], ['pt', 'dining', 'bella', true], ['en', 'lounge', 'tokyo', true],
  ['pt', 'sun-loungers', 'bali', true], ['en', 'lounge', 'berlin', false],
])('says so on the page of a collection, under the large picture and in its strip (%s %s %s)', async (lang, category, collection, large) => {
  open(`/${lang}/products/${category}?collection=${collection}`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const says = box => box.textContent.includes(words[lang])
  const figure = document.querySelector('.collection-photo')
  expect(isIllustration(picture(figure))).toBe(large)
  expect(says(figure.querySelector('figcaption'))).toBe(large)
  for (const item of document.querySelectorAll('.collection-pieces li')) expect(says(item), item.textContent).toBe(isIllustration(picture(item)))
})

it.each(['', '&view=list'])('says so on the card of a collection whose picture was made with AI%s', async view => {
  open('/en/products/dining?type=all' + view)
  await screen.findByRole('heading', { level: 1 }, slow)
  const card = name => [...document.querySelectorAll('main .rd-card-link')].find(link => link.textContent === name).closest('article')
  for (const name of ['Bella', 'Reno']) expect(card(name).textContent.includes(words.en), name).toBe(isIllustration(picture(card(name))))
  expect(card('Bella').textContent).toContain(words.en)
})

const says = (box, lang) => box.textContent.includes(words[lang])
const expectLabels = (boxes, lang) => {
  for (const box of boxes) expect(says(box, lang), box.textContent).toBe(isIllustration(picture(box)))
  expect(boxes.some(box => says(box, lang))).toBe(true)
}

it.each(['en', 'pt'])('says so in the suggestions of a product (%s)', async lang => {
  open(`/${lang}/product/bella-dining-table`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expectLabels([...document.querySelectorAll('.related-link')], lang)
})

it.each(['en', 'pt'])('says so in the results of the search (%s)', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/`]}><SearchPanel open onClose={() => {}} /></MemoryRouter>)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'bella' } })
  await waitFor(() => expect(document.querySelectorAll('.site-search-product-copy').length).toBeGreaterThan(1), slow)
  expectLabels([...document.querySelectorAll('.site-search-product-copy')].map(copy => copy.parentElement).filter(card => card.querySelector('img')), lang)
})

it.each(['en', 'pt'])('says so in the saved pieces (%s)', async lang => {
  localStorage.setItem('status_concept_favorites', JSON.stringify(['round-dining-table', 'berlin'].map(id => publicSearchProducts.find(product => product.id === id)).map(({ id, name, img }) => ({ id, name, img }))))
  render(<MemoryRouter initialEntries={[`/${lang}/favorites`]}><AuthProvider><FavoritesProvider><App /></FavoritesProvider></AuthProvider></MemoryRouter>)
  await waitFor(() => expect(document.querySelectorAll('.terrace-line')).toHaveLength(2), slow)
  expectLabels([...document.querySelectorAll('.terrace-line')], lang)
  localStorage.clear()
})

it.each(['en', 'pt'])('says so on the setting that covers a card under the pointer (%s)', async lang => {
  open(`/${lang}/products/lounge`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const settings = [...document.querySelectorAll('.rd-product-ambient')]
  for (const setting of settings) fireEvent.pointerEnter(setting.closest('article'))
  expectLabels(settings, lang)
})

it('says nothing on a photograph that covers a card', () => {
  const { container } = render(<article><AmbientPhoto src="/product-images/studio/base-sicily.webp" /></article>)
  fireEvent.pointerEnter(container.firstChild)
  expect(picture(container)).toBe('/product-images/studio/base-sicily.webp')
  expect(container.textContent).toBe('')
})

it('counts every frame, fabric and colour tried on a picture of the list', () => {
  const drawn = publicSearchProducts.filter(isIllustrated)
  const tried = drawn.flatMap(({ id }) => ['', '&finish=double', '&finish=dark-dark'].flatMap(finish => ['', ...fabricCodes].flatMap(fabric =>
    ['', ...baseFrames].map(frame => currentPhoto({ id, route: `/product/${id}?fabric=${fabric}&frame=${encodeURIComponent(frame)}${finish}` })))))
  const studio = tried.filter(image => image.includes('/studio/'))
  expect(new Set(studio).size).toBeGreaterThan(20)
  for (const image of studio) expect(isIllustration(image), image).toBe(true)
})

it.each(['en', 'pt'])('says so on the enlarged photograph and in the finishes library (%s)', async lang => {
  open(`/${lang}/product/bali`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const opener = document.querySelector('.rd-desktop-main-image button') || document.querySelector('.rd-desktop-main-image')
  fireEvent.click(opener)
  const viewer = await waitFor(() => { const box = document.querySelector('.viewer-name'); expect(box).toBeTruthy(); return box }, slow)
  expect(says(viewer, lang)).toBe(true)
  cleanup()
  open(`/${lang}/fabric-library?piece=bella-dining-armchair&finish=dark-dark`)
  const palette = await waitFor(() => { const box = document.querySelector('.palette-photo'); expect(box).toBeTruthy(); return box }, slow)
  expectLabels([palette], lang)
})

it.each(['en', 'pt'])('gives one answer about a picture on the page, in the saved pieces and in the library (%s)', async lang => {
  const choice = 'bella-dining-armchair?finish=dark-dark'
  expect(isIllustration(currentPhoto({ id: 'bella-dining-armchair', route: '/product/' + choice }))).toBe(true)
  open(`/${lang}/product/${choice}`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expect(picture(document.querySelector('.rd-desktop-main-image'))).toContain('dark-dark')
  expect(says(document.querySelector('.rd-detail-layout'), lang)).toBe(true)
  cleanup()
  open(`/${lang}/fabric-library?piece=${choice.replace('?', '&')}`)
  const palette = await waitFor(() => { const box = document.querySelector('.palette-photo'); expect(box).toBeTruthy(); return box }, slow)
  expect(says(palette, lang)).toBe(true)
})
