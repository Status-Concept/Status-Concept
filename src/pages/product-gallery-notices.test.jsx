import { afterEach, beforeAll, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { pieceRoute } from '../utils/bespoke'
import { photoDescriptions } from '../utils/photoDescriptions'
import { productDescription } from '../utils/siteMetadata'

beforeAll(() => sessionStorage.setItem('statvs-development-access', 'granted'))
afterEach(cleanup)

const open = async (address, lang = 'en') => {
  render(<MemoryRouter initialEntries={[`/${lang}/product/${address}`]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, { timeout: 15000 })
}
const main = () => document.querySelector('.rd-desktop-main-image img')
const thumbs = () => [...document.querySelectorAll('.rd-thumb')]

it.each([['en', /no longer available/], ['pt', /já não existe/]])('says when the finish of an old link is gone (%s)', async (lang, words) => {
  await open('lisbon-dining-armchair?finish=gone', lang)
  expect(screen.getByText(words)).toBeTruthy()
  cleanup()
  await open('lisbon-dining-armchair?finish=white-brown-white', lang)
  expect(screen.queryByText(words)).toBeNull()
}, 30000)

it('keeps the open photograph of a parasol when the size changes, and gives the white one back with the first', async () => {
  await open('glatz-alu-twist')
  const white = main().getAttribute('src')
  const count = thumbs().length
  const sizes = () => [...document.querySelectorAll('button[data-size]')]
  fireEvent.click(thumbs()[2])
  const photo = main().getAttribute('src')
  fireEvent.click(sizes()[1])
  expect(main().getAttribute('src')).toBe(photo)
  expect(thumbs()).toHaveLength(count - 1)
  fireEvent.click(sizes()[0])
  expect(main().getAttribute('src')).toBe(photo)
  expect(thumbs()).toHaveLength(count)
  fireEvent.click(thumbs()[0])
  expect(main().getAttribute('src')).toBe(white)
}, 30000)

it('says so when a photograph cannot be loaded, and never leaves the one before in its place', async () => {
  await open('bern-dining-armchair')
  fireEvent.load(main())
  fireEvent.click(thumbs()[1])
  const box = document.querySelector('.rd-desktop-main-image')
  fireEvent.error(main())
  expect(box.querySelector('.photo-failed').textContent).toBe('This photograph could not be loaded.')
  expect(box.querySelector('.piece-cover')).toBeNull()
}, 30000)

it('says what each photograph shows', () => {
  const images = ['/product-images/studio/a.webp', '/product-images/catalog/a/01.webp', '/product-images/catalog/a/02.webp', '/product-images/terrace/a.webp']
  expect(photoDescriptions(images, { scenes: [images[3]] })).toEqual(['studio photograph', 'photograph 1', 'photograph 2', 'in an outdoor setting'])
  expect(photoDescriptions(images, { scenes: [images[3]], pt: true })).toEqual(['fotografia de estúdio', 'fotografia 1', 'fotografia 2', 'num espaço exterior'])
})

it('links a palette to the fabric that was chosen', () => {
  expect(pieceRoute({ piece: 'berlin-modular-sofa', fabric: 'Sooty' })).toContain('fabric=')
})

it('never leaves a headline alone in the description for search engines', () => {
  const text = productDescription('Alexo', false, 'The classic parasol since 1931. ' + 'Alexo is an icon with a long history and '.repeat(6) + '.')
  expect(text).toBe('The classic parasol since 1931. See its sizes and finishes, or visit us in Quinta do Lago or Almancil.')
})
