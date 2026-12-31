import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import { colourModels, colourConfigurations } from '../../colour-preview/variants'
import { getColourTarget, getLocalColourProduct } from '../../colour-preview/targets'
import { demoProductIds } from '../../data/demoProducts'
import { publishedCorrectionProducts } from '../../data/productCatalog.source'
import { publicSearchProducts } from '../../data/productCatalog'
import { fabrics } from '../../data/fabrics'
import { fixedFrames } from '../../data/fixedFrames'
import { furnitureSizes } from '../../data/furnitureSizes'

afterEach(cleanup)

it('uses revised studio originals and a new name for every remade preview', () => {
  const originalOf = key => colourConfigurations.find(item => item.key === key).original
  expect([originalOf('gibraltar'), originalOf('oxford-daybed-plain')])
    .toEqual(['/product-images/studio/base-gibraltar-v3.webp', '/product-images/studio/base-oxford-daybed-v3.webp'])
  for (const key of ['antigua-xl', 'oxford', 'oxford-modular', 'oxford-daybed', 'crete']) {
    const revision = { 'antigua-xl': 'v5', 'oxford-daybed': 'v4' }[key] ?? 'v3'
    expect(colourConfigurations.find(item => item.key === key).original).toBe(`/src/colour-preview/images/${key}-original-${revision}.webp`)
  }
  for (const { key, colours, original, shows } of colourConfigurations) {
    for (const colour of colours) {
      if (colour.name === shows) {
        expect(colour.image).toBe(original)
        continue
      }
      const version = key === 'oxford-daybed' ? 'v8' : colour.name === 'Savane Whisper' ? 'v7' : ['bali-single', 'gibraltar', 'luanda'].includes(key) ? 'v6' : 'v5'
      expect(colour.image).toBe(`/product-images/studio/${key}-${colour.name.toLowerCase().replaceAll(' ', '-')}-${version}.webp`)
    }
  }
})

it('does not restart loading when the already-loaded colour is clicked again', async () => {
  await openPreview('?model=berlin')
  const button = screen.getByRole('button', { name: 'Sooty', exact: true })
  fireEvent.click(button)
  const image = screen.getByRole('img', { name: 'Berlin — Sooty' })
  fireEvent.load(image)
  expect(image.parentElement.getAttribute('aria-busy')).toBe('false')
  fireEvent.click(button)
  expect(image.parentElement.getAttribute('aria-busy')).toBe('false')
  expect(screen.queryByText('Loading…')).toBeNull()
})

it('only exposes the explicit local page list, including for inherited object keys', () => {
  for (const id of ['toString', '__proto__', 'constructor', 'fiji-divano', 'ibiza-able', 'cannes', 'unknown']) {
    expect(getLocalColourProduct(id)).toBeNull()
  }
})

it('links the Portuguese studio to its local product page', async () => {
  render(<MemoryRouter initialEntries={['/pt/colour-preview?model=antigua&configuration=antigua-xl']}><App /></MemoryRouter>)
  const link = await screen.findByRole('link', { name: 'Ver página local do produto' })
  expect(link.getAttribute('href')).toBe('/pt/product/antigua-xl-lounge/')
  fireEvent.click(link)
  expect(await screen.findByRole('group', { name: 'Acabamento da estrutura' })).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Lead Chiné', exact: true }))
  await waitFor(() => expect(document.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('antigua-xl-lead-chine-v5.webp'))
})

it.each([
  ['antigua-xl-lounge', 'antigua-xl', 'Antigua Corner Sofa'],
  ['oxford-2', 'oxford', 'Oxford Lounge Set'],
  ['oxford-modular-sofa', 'oxford-modular', 'Oxford Modular Sofa'],
  ['oxford', 'oxford-daybed', 'Oxford Daybed'],
  ['gibraltar', 'gibraltar', 'Gibraltar Double Sun Lounger'],
  ['crete-lounger', 'crete', 'Crete Daybed'],
])('makes the approved configuration %s publicly discoverable with a working picker', async (id, key, name) => {
  expect(demoProductIds.has(id)).toBe(false)
  expect(publishedCorrectionProducts.some(product => product.id === id)).toBe(false)
  expect(publicSearchProducts.filter(product => product.id === id)).toHaveLength(1)
  render(<MemoryRouter initialEntries={[`/en/product/${id}`]}><App /></MemoryRouter>)
  expect(await screen.findByRole('heading', { name, exact: true, level: 1 })).toBeTruthy()
  // Wood frames, and frames that are not seen, have no colour to choose.
  expect(Boolean(screen.queryByRole('group', { name: 'Frame finish' }))).toBe(!fixedFrames.has(id))
  expect(Boolean(screen.queryByRole('button', { name: 'Dimensions', exact: true }))).toBe(Object.hasOwn(furnitureSizes, id))
  const image = screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img')
  const original = image.getAttribute('src')
  fireEvent.click(await screen.findByRole('button', { name: 'Lead Chiné', exact: true }))
  await waitFor(() => expect(image.getAttribute('src')).toContain(`${key}-lead-chine-${{ 'bali-single': 'v6', gibraltar: 'v6', 'oxford-daybed': 'v8' }[key] ?? 'v5'}.webp`))
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  expect(image.getAttribute('src')).toBe(original)
})
const openPreview = async (query = '') => {
  render(<MemoryRouter initialEntries={[`/en/colour-preview${query}`]}><App /></MemoryRouter>)
  await screen.findByRole('img', { name: / — Original$/ })
}

it('uses only the requested models, excludes Cannes, Fiji and Ibiza, and includes universal Lead Chine', () => {
  expect(colourModels).not.toHaveLength(0)
  expect(colourModels.some(model => /cannes|fiji|ibiza/i.test(model.name))).toBe(false)
  for (const model of colourModels) {
    expect(model.colours.some(colour => colour.name === 'Lead Chine')).toBe(true)
    expect(model.colours.every(colour => colour.image)).toBe(true)
  }
  expect(colourConfigurations).not.toEqual([])
  expect(colourConfigurations.filter(target => !target.colours.length)).toEqual([])
  expect(colourConfigurations.every(target => target.colours.every(colour => colour.image))).toBe(true)
  for (const colour of colourConfigurations.flatMap(target => target.colours)) {
    expect(colour.swatch).toBe(fabrics.find(fabric => fabric.name === colour.name).image)
  }
})

it('resets to the correct original when choosing another configuration of the same model', async () => {
  await openPreview('?model=bali')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  fireEvent.change(screen.getByLabelText('Configuration'), { target: { value: 'bali-double' } })
  const image = await screen.findByRole('img', { name: 'Bali · Double sun lounger — Original' })
  expect(image.getAttribute('src')).toContain('/double-v2-studio.webp')
  fireEvent.click(screen.getByRole('button', { name: 'Nature Grey', exact: true }))
  expect(screen.getByRole('img', { name: 'Bali · Double sun lounger — Nature Grey' }).getAttribute('src')).toContain('bali-double-nature-grey-v5.webp')
})

it.each([
  ['antigua', 'antigua-xl', 'Antigua · XL corner sofa'],
  ['oxford', 'oxford-modular', 'Oxford · Modular sofa'],
  ['oxford', 'oxford-daybed', 'Oxford · Daybed'],
])('previews the source-catalogue configuration %s/%s without publishing a product route', async (model, key, name) => {
  await openPreview(`?model=${model}&configuration=${key}`)
  const original = screen.getByRole('img', { name: `${name} — Original` }).getAttribute('src')
  fireEvent.click(screen.getByRole('button', { name: 'Lead Chiné', exact: true }))
  expect(screen.getByRole('img', { name: `${name} — Lead Chine` }).getAttribute('src')).toContain(`${key}-lead-chine-${key === 'oxford-daybed' ? 'v8' : 'v5'}.webp`)
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  expect(screen.getByRole('img', { name: `${name} — Original` }).getAttribute('src')).toBe(original)
  expect(getColourTarget(key)).toBeNull()
})

it('keeps the Sicily centre module instead of substituting a corner module on colour selection', async () => {
  render(<MemoryRouter initialEntries={['/en/product/sicily-modular-set?part=centre']}><App /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: 'Lead Chiné', exact: true })
  const image = screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img')
  expect(image.getAttribute('src')).toContain('/sicily-centre.jpg')
  fireEvent.click(button)
  await waitFor(() => expect(image.getAttribute('src')).toContain('sicily-centre-lead-chine-v5.webp'))
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  expect(image.getAttribute('src')).toContain('/sicily-centre.jpg')
})

it.each([
  ['luanda', 'luanda-lounge-lead-chine-v5'], ['bali', 'bali-single-lead-chine-v6'], ['bali-double-sun-lounger', 'bali-double-lead-chine-v5'],
])('uses its own matching image for product %s', async (productId, file) => {
  render(<MemoryRouter initialEntries={[`/en/product/${productId}`]}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Lead Chiné', exact: true }))
  await waitFor(() => expect(screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img').getAttribute('src')).toContain(`${file}.webp`))
})

it('does not apply the main image colours to unprepared views, excluded models or fixed colour combinations', () => {
  expect(getColourTarget('berlin', null, 1)?.key).toBe('berlin-three-seat')
  expect(getColourTarget('berlin', null, 2)?.key).toBe('berlin-armchair')
  expect(getColourTarget('berlin', null, 3)).toBeNull()
  expect(getColourTarget('berlin-modular-sofa', null, 1)?.key).toBe('berlin-u')
  expect(getColourTarget('berlin-modular-sofa', null, 2)?.key).toBe('berlin-front')
  expect(getColourTarget('berlin-modular-sofa', null, 3)).toBeFalsy()
  expect(getColourTarget('sicily-modular-set', 'centre')?.key).toBe('sicily-centre')
  expect(getColourTarget('sicily-modular-set', 'unknown')).toBeNull()
  for (const id of ['ibiza-able', 'fiji-divano', 'cannes', 'local-product-7794651d9fa7']) expect(getColourTarget(id)).toBeNull()
})

it.each([
  ['berlin-modular-sofa', 2, 'berlin-u'],
  ['berlin-modular-sofa', 3, 'berlin-front'],
  ['berlin', 1, 'berlin-set'],
  ['berlin', 3, 'berlin-armchair'],
])('previews the matching fabric for %s while selecting a swatch on view %s', async (id, view, key) => {
  render(<MemoryRouter initialEntries={[`/en/product/${id}`]}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`^View photo ${view}(,|$)`) }))
  const image = screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img')
  const original = image.getAttribute('src')
  fireEvent.click(await screen.findByRole('button', { name: 'Nature Grey', exact: true }))
  expect(image.getAttribute('src')).toContain('/studio/' + key + '-nature-grey-v5.webp')
  expect(screen.queryByText(/Fabric sample only/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  expect(image.getAttribute('src')).toBe(original)
  expect(document.querySelector('.rd-thumbs [aria-pressed="true"] img').getAttribute('src')).toBe(original)
})

it('changes the Berlin studio image and restores the original', async () => {
  await openPreview()
  const original = screen.getByRole('img', { name: 'Berlin — Original' }).getAttribute('src')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  const image = await screen.findByRole('img', { name: 'Berlin — Sooty' })
  fireEvent.load(image)
  expect(image.getAttribute('src')).toContain('/studio/berlin-sooty-v5.webp')
  expect(screen.queryByText(/Fabric sample only/)).toBeNull()
  expect(screen.getByRole('button', { name: 'Sooty', exact: true }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('heading', { name: 'Berlin', exact: true })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  expect(screen.getByRole('img', { name: 'Berlin — Original' }).getAttribute('src')).toBe(original)
})

it('resets the selected colour on model changes and handles a failed variant image', async () => {
  await openPreview('?model=bali')
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  fireEvent.error(screen.getByRole('img', { name: 'Bali — Sooty' }))
  expect(screen.getByRole('alert')).toBeTruthy()
  expect(screen.getByRole('img', { name: 'Bali — Original' })).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'crete' } })
  await waitFor(() => expect(screen.getByRole('img', { name: 'Crete Daybed — Original' })).toBeTruthy())
  expect(screen.queryByRole('button', { name: 'Sooty', exact: true })).toBeNull()
})

it('shows the Sooty Berlin preview and resets the selection', async () => {
  render(<MemoryRouter initialEntries={['/en/product/berlin-modular-sofa']}><App /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: 'Sooty', exact: true })
  const image = screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img')
  const original = image.getAttribute('src')
  fireEvent.click(button)
  expect(image.getAttribute('src')).toContain('/studio/berlin-sooty-v5.webp')
  expect(screen.queryByText(/Fabric sample only/)).toBeNull()
  expect(button.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: /^(Original|Reset)$/, exact: true }))
  await waitFor(() => expect(image.getAttribute('src')).toBe(original))
})

it('keeps Sicily gallery views available when a fabric is selected', async () => {
  render(<MemoryRouter initialEntries={['/en/product/sicily-modular-set']}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: /^View photo 2/ }))
  fireEvent.click(await screen.findByRole('button', { name: 'Lungo 002', exact: true }))
  // The whole set comes first, then the three modules.
  expect(screen.getByRole('button', { name: /^View photo 4/ })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /^View photo 3/ }))
  expect(screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img').getAttribute('src')).toContain('sicily-centre-lungo-002')
})
