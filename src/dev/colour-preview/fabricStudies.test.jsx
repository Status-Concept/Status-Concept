import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync } from 'node:fs'
import sharp from 'sharp'
import App from '../../App'
import { publicSearchProducts } from '../../data/productCatalog'
import { approvedWhitePhoto } from '../../data/approvedWhitePhotos'
import { fabricStudies, productColourViews } from './targets'
import { getStudyView } from './variants'

afterEach(cleanup)
const mainImage = () => screen.getByRole('button', { name: 'Open full-size image' }).querySelector('img')

const PALE_FABRIC = {
  manila: [[587, 559], [515, 558], [678, 559]],
  'local-product-d4a5fba0f1ba': [[1117, 656], [1309, 455]],
  'laguna-dining-set': [[898, 488], [312, 502], [392, 516]],
  'cairo-sofa-set': [[414, 217], [225, 371], [603, 393]],
}
const FRAMES = [
  ['manila', 'catalogue-white/L17.webp', 688, 663],
  ['local-product-d4a5fba0f1ba', 'catalogue-photos/miami-1.webp', 914, 562],
  ['laguna-dining-set', 'catalogue-white/D07.webp', 710, 432],
  ['cairo-sofa-set', 'catalogue-white/L09.webp', 590, 395],
  ['duna', 'catalogue-white/duna.webp', 708, 308],
  ['zanzibar-2', 'catalogue-white/D15.webp', 853, 530],
]

it('ties every fabric study to one public product and to the exact photograph it was made from', async () => {
  expect(Object.keys(fabricStudies)).toHaveLength(34)
  for (const [id, study] of Object.entries(fabricStudies)) {
    const products = publicSearchProducts.filter(product => product.id === id)
    expect(products, id).toHaveLength(1)
    expect(productColourViews[id], id).toBeUndefined()
    expect([approvedWhitePhoto(id), products[0].images[0]], id).toContain(study.original)
    const original = await sharp('public' + study.original).metadata()
    const { model } = getStudyView(id)
    expect(model.colours.map(colour => colour.name)).toEqual(study.colours)
    for (const colour of model.colours) {
      expect(colour.swatch, colour.name).toMatch(/^\/materials\/(sunbrella|divano)\//)
      expect(colour.image).toBe(`/product-images/studio/study-${id}-${colour.name.toLowerCase().replaceAll(' ', '-')}${['tahiti-2', 'sicily-chaise'].includes(id) ? '-v2' : ''}.webp`)
      for (const width of [400, 800]) expect(existsSync('public' + colour.image.replace('.webp', `-w${width}.webp`)), colour.image).toBe(true)
      const preview = await sharp('public' + colour.image).metadata()
      expect([preview.width, preview.height], colour.image).toEqual([original.width, original.height])
    }
  }
  expect(fabricStudies['crete-sun-lounger'].colours).toEqual(['Lead Chine', 'Sooty', 'Nature Grey'])
  expect(getStudyView('berlin', 'Sooty')).toBeNull()
  // Every study is in a base colour: nothing outside the confirmed fabrics.
  const base = ['Lead Chine', 'Sooty', 'Nature Grey', 'Savane Whisper', 'Lungo 002']
  for (const study of Object.values(fabricStudies)) for (const name of study.colours) expect(base).toContain(name)
}, 30000)

it('shows a Seville study with the white frame left as photographed', async () => {
  render(<MemoryRouter initialEntries={['/en/product/seville']}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Sooty', exact: true }, { timeout: 5000 }))
  expect(mainImage().getAttribute('src')).toContain('study-seville-sooty')
  // The arm frames stay white: sample the left armrest's upright in the study.
  const { data, info } = await sharp('public/product-images/studio/study-seville-sooty.webp').raw().toBuffer({ resolveWithObject: true })
  const at = (x, y) => [0, 1, 2].map(c => data[(y * info.width + x) * info.channels + c])
  const frame = at(325, 420)
  expect(Math.min(...frame), String(frame)).toBeGreaterThan(200)
})

it('covers the palest cushions completely and leaves the frames as photographed', async () => {
  const sample = async (file, x, y) => {
    const { data, info } = await sharp('public/product-images/' + file).raw().toBuffer({ resolveWithObject: true })
    return [0, 1, 2].map(c => data[(y * info.width + x) * info.channels + c])
  }
  // Near-white in the photographs, so a loose mask leaves white patches here.
  for (const [id, points] of Object.entries(PALE_FABRIC)) {
    for (const [x, y] of points) {
      const sooty = await sample(`studio/study-${id}-sooty.webp`, x, y)
      expect(Math.max(...sooty), `${id} ${x},${y}: ${sooty}`).toBeLessThan(120)
    }
  }
  for (const [id, photo, x, y] of FRAMES) {
    const before = await sample(photo, x, y)
    const after = await sample(`studio/study-${id}-sooty.webp`, x, y)
    expect(Math.max(...before.map((v, c) => Math.abs(v - after[c]))), `${id}: ${before} -> ${after}`).toBeLessThan(40)
  }
})

it('shows the Tahiti cushions in the same fabric as the sofa', async () => {
  const { model } = getStudyView('tahiti-2')
  for (const colour of model.colours) {
    const { data, info } = await sharp('public' + colour.image).raw().toBuffer({ resolveWithObject: true })
    const mean = (left, top, width, height) => {
      const sum = [0, 0, 0]
      for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) for (let c = 0; c < 3; c++) sum[c] += data[(y * info.width + x) * info.channels + c]
      return sum.map(value => value / (width * height))
    }
    const back = mean(800, 236, 50, 40)
    for (const cushion of [mean(630, 226, 70, 45), mean(905, 226, 60, 45)]) {
      expect(Math.max(...cushion.map((value, c) => Math.abs(value - back[c]))), `${colour.name}: ${cushion} beside ${back}`).toBeLessThan(35)
    }
  }
})

it('swaps only the studied photograph and carries the fabric into the enquiry', async () => {
  render(<MemoryRouter initialEntries={['/en/product/athens']}><App /></MemoryRouter>)
  const sooty = await screen.findByRole('button', { name: 'Sooty', exact: true }, { timeout: 5000 })
  expect(screen.queryByRole('group', { name: 'Frame finish' })).toBeNull()
  const original = mainImage().getAttribute('src')
  expect(original).toContain('S01')
  fireEvent.click(sooty)
  expect(mainImage().getAttribute('src')).toContain('study-athens-sooty')
  expect(decodeURIComponent(screen.getByRole('link', { name: 'WhatsApp us' }).getAttribute('href'))).toContain('Fabric Sooty 3758')
  expect(screen.getByText('Colours are approximate. Check a physical sample.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Original', exact: true }))
  expect(mainImage().getAttribute('src')).toBe(original)
  expect(decodeURIComponent(screen.getByRole('link', { name: 'WhatsApp us' }).getAttribute('href'))).not.toContain('Sooty')
})

it('opens a shared fabric link on the studied photograph, also for lounge sets', async () => {
  render(<MemoryRouter initialEntries={['/en/product/dakkar?fabric=10040']}><App /></MemoryRouter>)
  const nature = await screen.findByRole('button', { name: 'Nature Grey', exact: true }, { timeout: 5000 })
  expect(nature.getAttribute('aria-pressed')).toBe('true')
  expect(mainImage().getAttribute('src')).toContain('study-dakkar-nature-grey')
  expect(screen.queryByText(/Fabric sample only/)).toBeNull()
})
