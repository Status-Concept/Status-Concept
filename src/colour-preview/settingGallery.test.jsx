import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import sharp from 'sharp'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { getColourTarget, getLocalColourProduct, localColourPages, productColourViews } from './targets'
import { colourConfigurations, getFabricView } from './variants'

// jsdom does not implement native modal methods.
const modal = HTMLDialogElement.prototype
const saved = Object.getOwnPropertyDescriptors(modal)
beforeAll(() => {
  modal.showModal = function () { this.open = true }
  modal.close = function () { this.open = false }
})
afterAll(() => {
  for (const key of ['showModal', 'close']) {
    if (saved[key]) Object.defineProperty(modal, key, saved[key])
    else delete modal[key]
  }
})
afterEach(cleanup)

const open = async (id, lang = 'en') => {
  render(<MemoryRouter initialEntries={[`/${lang}/product/${id}`]}><App /></MemoryRouter>)
  if (id === 'sicily-modular-set') {
    await screen.findByRole('region', { name: 'Product gallery' })
    expect(screen.queryByRole('group', { name: 'Fabric colour' })).toBeNull()
  } else {
    await screen.findByRole('group', { name: lang === 'en' ? 'Fabric colour' : 'Cor do tecido' })
  }
  return document.querySelector('.rd-desktop-main-image img')
}
// A thumbnail also says what it shows: "View photo 2, In setting".
const button = name => /(photo|fotografia) \d+$/.test(name) ? new RegExp('^' + name + '(,|$)') : name
const press = name => fireEvent.click(screen.getByRole('button', { name: button(name), exact: true }))
const src = node => node.getAttribute('src')
const pressPhoto = photo => {
  const button = [...document.querySelectorAll('.rd-thumbs button')].find(item => src(item.querySelector('img')) === photo)
  expect(button, photo).toBeTruthy()
  fireEvent.click(button)
}

// Gibraltar shows no photograph in a setting, only its illustration.
const withSetting = Object.keys(localColourPages).filter(id => localColourPages[id].setting !== false)

it('leaves the photograph by the lake out of the Gibraltar page', async () => {
  const product = getLocalColourProduct('gibraltar')
  expect([product.settingImage, product.images]).toEqual([undefined, [product.img, '/src/colour-preview/images/gibraltar-original-v5.webp']])
  await open('gibraltar')
  expect(document.body.innerHTML).not.toContain('catalog/gibraltar/')
  expect(document.body.innerHTML).toContain('/product-images/terrace/gibraltar.webp')
})

it.each(withSetting)('keeps the %s setting separate from all studio finishes', async id => {
  const product = getLocalColourProduct(id)
  const source = `/product-images/catalog/${id}/${localColourPages[id].setting || '01'}.webp`
  expect(product.settingImage).toBe(source)
  expect(product.images).toEqual([product.img, ...(localColourPages[id].more || []), source])
  await open(id)
  const photo = () => document.querySelector('.rd-desktop-main-image img')
  const studio = src(photo())
  const mobile = document.querySelector('.rd-mobile-gallery-track')
  const samples = within(screen.getByRole('group', { name: 'Fabric colour' })).getAllByRole('button')
  for (const sample of samples) {
    pressPhoto(source)
    await waitFor(() => expect(src(photo())).toBe(source))
    expect(photo().style.filter).toBe('')
    expect([...mobile.querySelectorAll('img')].some(item => src(item) === source)).toBe(true)
    fireEvent.click(sample)
    expect(sample.getAttribute('aria-pressed')).toBe('true')
    const colour = getFabricView(getColourTarget(id), sample.textContent.replace('Lead Chiné', 'Lead Chine')).colour
    await waitFor(() => expect(src(photo())).toBe(colour.image))
    expect(photo().style.filter).toBe('')
    expect(src(photo())).toContain('/product-images/studio/')
    expect(src(mobile.children[0].querySelector('img'))).toBe(colour.image)
    expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].href)).toContain(colour.name.replace('Lead Chine','Lead Chiné'))
    pressPhoto(source)
    await waitFor(() => expect(src(photo())).toBe(source))
    expect(screen.getByText(/setting shows the original/)).toBeTruthy()
    press('Open full-size photo')
    expect(src(within(screen.getByRole('dialog')).getByRole('img'))).toBe(source)
    press('Close')
    press('Original')
    await waitFor(() => expect(src(photo())).toBe(studio))
  }
}, 12000)

it('compares supplier samples and applies the choice to the correct photo', async () => {
  const photo = await open('gibraltar')
  press('View photo 3')
  press('Compare fabrics')
  const dialog = within(screen.getByRole('dialog', { name: 'Compare fabrics' }))
  const sooty = dialog.getByRole('button', { name: /Sooty.*3758/ })
  expect(src(sooty.querySelector('img'))).toBe('/materials/sunbrella/sooty-3758.webp')
  fireEvent.click(sooty)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(src(photo)).toContain('gibraltar-sooty-v6')
  expect(screen.getByRole('button', { name: 'Sooty' }).getAttribute('aria-pressed')).toBe('true')
})

it('opens the piece when a frame colour is chosen on its setting photograph', async () => {
  const photo = await open('gibraltar', 'en')
  press('View photo 3')
  expect(screen.getByText('Indicative colour. The photo keeps the original frame.')).toBeTruthy()
  press('Beige')
  expect(src(photo)).toContain('gibraltar-beige-frame-v2')
  fireEvent.error(photo)
  expect(src(photo)).toContain('base-gibraltar-v3')
  expect(screen.getByRole('button', { name: 'Beige' }).getAttribute('aria-pressed')).toBe('false')
  expect(screen.getByRole('alert').textContent).toContain('This colour could not load.')
})

it('preserves the selected fabric and frame if the setting fails in Portuguese', async () => {
  const photo = await open('bali', 'pt')
  press('Nature Grey')
  const frame = screen.getByRole('button', { name: 'Bege' })
  fireEvent.click(frame)
  const studio = src(photo)
  expect(studio).toContain('bali-single-beige-frame-nature-grey-v2')
  press('Ver fotografia 2')
  fireEvent.error(photo)
  expect(src(photo)).toBe(studio)
  expect(frame.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getAllByText(/fotografia de ambiente está indisponível/).length).toBeGreaterThan(0)
  expect(screen.queryByRole('button', { name: button('Ver fotografia 2') })).toBeNull()
  expect(new URL(document.querySelector('.statvs-product-actions a').href).searchParams.get('product_pt')).toContain('Tecido Nature Grey 10040 · Estrutura a confirmar: Bege')
})

it('ignores a failed hidden variant and keeps the selected module in the lightbox', async () => {
  const photo = await open('sicily-modular-set')
  press('View photo 4')
  press('Lead Chiné')
  fireEvent.error(document.querySelector('.rd-mobile-gallery-track img'))
  expect(src(photo)).toContain('sicily-ottoman-lead-chine')
  press('Open full-size photo')
  const enlarged = within(screen.getByRole('dialog')).getByRole('img')
  expect(src(enlarged)).toBe(src(photo))
  fireEvent.error(enlarged)
  expect(src(photo)).toContain('sicily-ottoman')
  expect(screen.getByText('This colour could not load. Showing the original.').getAttribute('role')).toBe('alert')
})

it('decodes every responsive setting and all prepared fabrics on disk', async () => {
  for (const id of withSetting) {
    const { settingImage } = getLocalColourProduct(id)
    for (const width of [400, 800, null]) {
      const file = 'public' + (width ? settingImage.replace('.webp', `-w${width}.webp`) : settingImage)
      const { info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
      if (width) expect(info.width).toBe(width)
      else expect(info.width).toBeGreaterThan(800)
    }
  }
  for (const { colours } of colourConfigurations.filter(model => !model.sampleOnly)) {
    for (const { image } of colours) {
      const buffer = await sharp('public' + image).resize(80).toBuffer()
      expect(buffer.length).toBeGreaterThan(0)
    }
  }
}, 20000)

it('matches a dedicated original to each mapped gallery slot', () => {
  for (const [id, keys] of Object.entries(productColourViews)) {
    const product = publicSearchProducts.find(item => item.id === id)
    keys.forEach((key, index) => {
      const view = getColourTarget(id, null, index)
      expect(view.key).toBe(key)
      if (product.photoFabrics) {
        expect(product.images[index]).toMatch(/berlin-catalogue\/.+-studio.webp/)
        expect(product.photoFabrics[index]).toBeTruthy()
      } else expect(product?.images[index], id).toBe(view.original)
    })
  }
})

it.each(Object.entries(productColourViews))('switches every prepared fabric on each %s view', async (id, keys) => {
  const photo = await open(id)
  const track = document.querySelector('.rd-mobile-gallery-track')
  for (const [view, key] of keys.entries()) {
    // The Sicily page opens with the whole set, before its modules.
    const index = id === 'sicily-modular-set' ? view + 1 : view
    if (track.children.length > 1) press(`View photo ${index + 1}`)
    else expect(index).toBe(0)
    const model = colourConfigurations.find(item => item.key === key)
    if (model.sampleOnly) {
      const original = src(photo)
      expect(original).toContain(key === 'luanda-armchair' ? '/catalogue-photos/luanda-chair-' : '/berlin-catalogue/')
      for (const colour of model.colours) {
        press(colour.name.replace('Lead Chine', 'Lead Chiné'))
        expect(src(photo)).toBe(original)
        expect(photo.style.filter).toBe('')
        expect(src(track.children[index].querySelector('img'))).toBe(original)
        expect(document.querySelector('a[href*="enquiry=1"]').href).toContain('Fabric')
      }
      press('Original')
      continue
    }
    expect(src(photo)).toBe(model.original)
    const buttons = within(screen.getByRole('group', { name: 'Fabric colour' }))
    for (const colour of model.colours) {
      fireEvent.click(buttons.getByRole('button', { name: colour.name.replace('Lead Chine', 'Lead Chiné') }))
      expect(src(photo)).toBe(colour.image)
      expect(photo.style.filter).toBe('')
      const opaqueImage = colour.image.replace('/product-images/studio/', '/product-images/catalogue-opaque/')
      expect(photo.getAttribute('srcset')).toContain(opaqueImage)
      expect(track.children[index].querySelector('img').getAttribute('srcset'))
        .toContain(opaqueImage.replace('.webp', '-w800.webp'))
      expect(src(track.children[index].querySelector('img'))).toBe(colour.image)
    }
    press('Original')
    expect(src(photo)).toBe(model.original)
    expect(photo.style.filter).toBe('')
  }
}, 15000)
