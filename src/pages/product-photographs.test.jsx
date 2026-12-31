import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'

// What each photograph of a product page shows, and what the page says about it.
const slow = { timeout: 10000 }
const open = async (path, lang = 'en') => {
  render(<MemoryRouter initialEntries={[`/${lang}/product/${path}`]}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, slow)
  return [...document.querySelectorAll('.rd-thumbs button')]
}
const shown = () => new URL(document.querySelector('.rd-desktop-main-image img').src).pathname.replace(/-w\d+(?=\.webp$)/, '')
const files = photos => photos.map(photo => {
  fireEvent.click(photo)
  return shown()
})
const caption = () => document.querySelector('.configuration-caption')?.textContent
const text = () => document.querySelector('main').textContent

afterEach(cleanup)

it.each([
  ['en', ['Corner sofa with two armchairs', 'U-shaped sofa', 'U-shaped sofa', 'Corner sofa with one armchair and two coffee tables']],
  ['pt', ['Sofá de canto com duas poltronas', 'Sofá em U', 'Sofá em U', 'Sofá de canto com uma poltrona e duas mesas de centro']],
])('gives each photograph of the modular Berlin its own caption (%s)', async (lang, captions) => {
  const photos = await open('berlin-modular-sofa', lang)
  const seen = photos.map(photo => {
    fireEvent.click(photo)
    return caption()
  })
  // The last one is the illustration made from the first photograph.
  expect(seen).toEqual([...captions, captions[0]])
})

it.each(['en', 'pt'])('shows the Corsica plain, without the photographs of the one with bands (%s)', async lang => {
  await open('corsica', lang)
  expect(new Set([...document.querySelectorAll('.rd-page-shell img, main img')].map(img => img.getAttribute('src')).filter(src => src.includes('/corsica')))).toEqual(new Set(['/product-images/catalog/corsica/08-v2.webp', '/product-images/terrace/corsica-v2.webp']))
  expect(text()).not.toMatch(/padded|acolchoad|quilted/i)
})

it.each(['en', 'pt'])('shows one Crete lounger alone in each of its two fabrics (%s)', async lang => {
  const sooty = ['/product-images/studio/base-crete-sun-lounger-v1.webp', ...['01', '02'].map(n => `/product-images/catalog/crete-sun-lounger/${n}.webp`)]
  expect(files(await open('crete-sun-lounger', lang)).slice(0, 3)).toEqual(sooty)
  fireEvent.click(screen.getByRole('button', { name: /^Lead Chiné/ }))
  expect(shown()).toBe('/product-images/catalogue-white/crete-lead-chine.webp')
})

it.each([['en', 'Conrad Sun Lounger'], ['pt', 'Espreguiçadeira Conrad']])('opens the Conrad on the piece alone, with its eight photographs and the terrace (%s)', async (lang, name) => {
  const photos = files(await open('conrad-sun-lounger', lang))
  expect(photos).toEqual(['/product-images/list-covers/conrad.webp', ...['06', '01', '02', '03', '04', '07', '08'].map(n => `/product-images/catalog/conrad/${n}.webp`), '/product-images/terrace/conrad.webp'])
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name)
})

it('shows the real photographs before the illustration', async () => {
  const berlin = files(await open('berlin-modular-sofa'))
  expect(berlin.slice(-2)).toEqual(['/product-images/catalog/berlin-modular-sofa/01.webp', expect.stringContaining('/terrace/')])
  cleanup()
  const bali = files(await open('bali-lounge-2'))
  expect(bali.slice(-2)).toEqual(['/product-images/catalog/bali-lounge-2/01.webp', expect.stringContaining('/terrace/')])
  cleanup()
  const lounger = files(await open('bali'))
  expect(lounger.slice(-2)).toEqual(['/product-images/catalog/bali/01.webp', expect.stringContaining('/terrace/')])
})

it.each(['en', 'pt'])('omits generation labels from every gallery view and accessible name (%s)', async lang => {
  for (const id of ['bali-lounge-2', 'bali']) {
    const photos = await open(id, lang)
    expect(photos.length).toBeGreaterThan(1)
    for (const photo of photos) {
      fireEvent.click(photo)
      expect(document.querySelector('main').innerHTML, shown()).not.toMatch(/\b(?:AI|IA)\b/i)
    }
    cleanup()
  }
})

it('keeps the studio and setting captions and a numbered name for the terrace view', async () => {
  const photos = await open('bali-lounge-2')
  expect(photos.map(photo => photo.textContent.trim())).toEqual(['Studio', 'In setting', ''])
  expect(photos[2].getAttribute('aria-label')).toMatch(/^View photo 3, ./)
})

it('keeps the fabric chosen for the studio view off the photograph of the setting', async () => {
  const seen = files(await open('berlin-modular-sofa?fabric=10014'))
  expect(seen).toContain('/product-images/catalog/berlin-modular-sofa/01.webp')
})

it.each([
  ['antigua-sofa-pair', 1], ['berlin-modular-sofa', 3], ['berlin-three-seater', 2], ['berlin-armchair', 2],
])('shows each angle of %s once', async (id, studio) => {
  const seen = files(await open(id)).filter(file => !file.includes('/terrace/') && !file.includes('/catalog/'))
  expect(seen).toHaveLength(studio)
})

it('keeps the photographs of the Antigua in its other fabric', async () => {
  const seen = files(await open('antigua-sofa-pair?fabric=10040&fabric-photos=1'))
  expect(seen).toEqual(['/product-images/collection-originals/antigua-sofa-pair-4.webp', '/product-images/collection-originals/antigua-sofa-pair-5.webp'])
})

it('opens an old link to a view that is gone on the same piece', async () => {
  await open('berlin-modular-sofa?view=3')
  expect(caption()).toBe('U-shaped sofa')
  cleanup()
  await open('berlin-armchair?view=2')
  expect(shown()).toContain('armchair-v2')
})

it.each([
  ['zagreb', /white version/, /versão branca/],
  ['bali-lounge-2', /white frame and light blue fabric/, /estrutura branca e tecido azul-claro/],
  ['conrad-sun-lounger', /double version and a cushion\./, /versão dupla e uma almofada/],
  ['armona-lounge', /sun lounger/, /espreguiçadeira/],
])('says what else the photographs of %s show', async (id, en, pt) => {
  await open(id)
  expect(text()).toMatch(en)
  cleanup()
  await open(id, 'pt')
  expect(text()).toMatch(pt)
})

it('leaves out the picture of another parasol', async () => {
  expect(files(await open('glatz-castello-pro'))).toEqual(['/product-images/cards-white-v1/glatz-castello-pro.webp', ...['01', '02', '04', '05'].map(photo => `/product-images/glatz/castello-pro/${photo}.webp`), expect.stringContaining('/terrace/')])
})
