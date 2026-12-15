import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import sharp from 'sharp'
import App from '../../App'
import { publicSearchProducts } from '../../data/productCatalog'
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
  await screen.findByRole('group', { name: lang === 'en' ? 'Fabric colour' : 'Cor do tecido' }, { timeout: 5000 })
  return document.querySelector('.rd-desktop-main-image img')
}
const press = name => fireEvent.click(screen.getByRole('button', { name, exact: true }))
const src = node => node.getAttribute('src')

it.each(Object.keys(localColourPages))('keeps the %s setting separate from all studio finishes', async id => {
  const product = getLocalColourProduct(id)
  const source = `/product-images/hero-minimal/${id}.webp`
  expect(product.settingImage).toBe(source)
  expect(product.images).toEqual([product.img, source])
  const photo = await open(id)
  const studio = src(photo)
  const mobile = document.querySelector('.rd-mobile-gallery-track')
  const samples = within(screen.getByRole('group', { name: 'Fabric colour' })).getAllByRole('button')
  for (const sample of samples) {
    press('View image 2')
    expect(src(photo)).toBe(source)
    expect(photo.style.filter).toBe('')
    expect(src(mobile.children[1].querySelector('img'))).toBe(source)
    fireEvent.click(sample)
    expect(sample.getAttribute('aria-pressed')).toBe('true')
    const colour = getFabricView(getColourTarget(id), sample.textContent).colour
    expect(src(photo)).toBe(colour.image)
    expect(photo.style.filter).toMatch(/url\(.*#textile-/)
    expect(src(mobile.children[0].querySelector('img'))).toBe(colour.image)
    expect(decodeURIComponent(screen.getByRole('link', { name: 'WhatsApp us' }).href)).toContain(colour.name.replace('Lead Chine','Lead Chiné'))
    press('View image 2')
    expect(src(photo)).toBe(source)
    expect(screen.getByText(/setting shows the original/)).toBeTruthy()
    press('Open full-size image')
    expect(src(within(screen.getByRole('dialog')).getByRole('img'))).toBe(source)
    press('Close')
    press('Original')
    expect(src(photo)).toBe(studio)
  }
}, 12000)

it('compares supplier samples and applies the choice to the correct photo', async () => {
  const photo = await open('gibraltar')
  press('View image 2')
  press('Compare fabrics')
  const dialog = within(screen.getByRole('dialog', { name: 'Compare fabrics' }))
  const sooty = dialog.getByRole('button', { name: /Sooty.*3758/ })
  expect(src(sooty.querySelector('img'))).toBe('/materials/sunbrella/sooty-3758.webp')
  fireEvent.click(sooty)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(src(photo)).toContain('gibraltar-sooty-v4')
  expect(screen.getByRole('button', { name: 'Sooty' }).getAttribute('aria-pressed')).toBe('true')
})

it('preserves the selected fabric and frame if the setting fails in Portuguese', async () => {
  const photo = await open('gibraltar', 'pt')
  press('Sooty')
  const studio = src(photo)
  const frame = screen.getByRole('combobox', { name: 'Acabamento da estrutura' })
  fireEvent.change(frame, { target: { value: 'White' } })
  press('Ver imagem 2')
  fireEvent.error(photo)
  expect(src(photo)).toBe(studio)
  expect(frame.value).toBe('White')
  expect(screen.getByText(/fotografia de ambiente está indisponível/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Ver imagem 2' })).toBeNull()
  expect(new URL(document.querySelector('a[href*="enquiry=1"]').href).searchParams.get('product')).toContain('Tecido Sooty 3758 · Estrutura a confirmar · White')
})

it('ignores a failed hidden variant and keeps the selected module in the lightbox', async () => {
  const photo = await open('sicily-modular-set')
  press('View image 3')
  press('Lead Chine')
  fireEvent.error(document.querySelector('.rd-mobile-gallery-track img'))
  expect(src(photo)).toContain('sicily-ottoman-lead-chine')
  press('Open full-size image')
  const enlarged = within(screen.getByRole('dialog')).getByRole('img')
  expect(src(enlarged)).toBe(src(photo))
  fireEvent.error(enlarged)
  expect(src(photo)).toContain('sicily-ottoman')
  expect(screen.getByRole('alert')).toBeTruthy()
})

it('decodes all seven responsive settings and all prepared fabrics on disk', async () => {
  for (const id of Object.keys(localColourPages)) {
    const { settingImage } = getLocalColourProduct(id)
    for (const width of [400, 800, null]) {
      const file = 'public' + (width ? settingImage.replace('.webp', `-w${width}.webp`) : settingImage)
      const { info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
      if (width) expect(info.width).toBe(width)
      else expect(info.width).toBeGreaterThan(800)
    }
  }
  for (const { colours } of colourConfigurations) {
    for (const { image } of colours) {
      const buffer = await sharp('src/dev/colour-preview/images/' + image.split('/').pop()).resize(80).toBuffer()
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
  for (const [index, key] of keys.entries()) {
    press(`View image ${index + 1}`)
    const model = colourConfigurations.find(item => item.key === key)
    if (model.model === 'berlin' || key === 'luanda-armchair') {
      const original = src(photo)
      expect(original).toContain(key === 'luanda-armchair' ? '/catalogue-photos/luanda-chair-' : '/berlin-catalogue/')
      for (const colour of model.colours) {
        press(colour.name)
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
      fireEvent.click(buttons.getByRole('button', { name: colour.name }))
      expect(src(photo)).toBe(colour.image)
      const filter = photo.closest('button').querySelector('filter')
      expect(photo.style.filter).toContain('#' + filter.id)
      expect(filter.querySelector('feImage').getAttribute('href')).toBe(model.colours.find(c => c.name === 'Lead Chine').image)
      expect(track.children[index].querySelector('img').style.filter).toContain('#textile-')
      expect(src(track.children[index].querySelector('img'))).toBe(colour.image)
    }
    press('Original')
    expect(src(photo)).toBe(model.original)
    expect(photo.style.filter).toBe('')
  }
}, 15000)
