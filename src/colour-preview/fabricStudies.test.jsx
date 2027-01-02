import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { approvedWhitePhoto, chairSets } from '../data/approvedWhitePhotos'
import { fabricStudies, productColourViews } from './targets'
import { colourConfigurations, getStudyView } from './variants'

afterEach(cleanup)
const mainImage = () => screen.getByRole('button', { name: /^Open full-size photo/ }).querySelector('img')

const PALE_FABRIC = {
  // The three loose cushions of the bed take its fabric too.
  'antalya-daybed': [[600, 545], [770, 545], [860, 545]],
  manila: [[587, 412], [515, 411], [678, 412]],
  'laguna-dining-chair': [[898, 488], [312, 502], [392, 516]],
  'cairo-sofa-set': [[560, 560], [300, 860], [1200, 800], [1370, 240]],
}
const FRAMES = [
  ['manila', 'catalogue-white/L17-v2.webp', 688, 516],
  ['laguna-dining-chair', 'catalogue-white/D07.webp', 710, 432],
  ['cairo-sofa-set', 'catalogue-white/L09-v2.webp', 260, 570],
  ['duna', 'studio/study-duna-beige.webp', 708, 308],
]

it('gives a new name to exactly the views that have the weave of Savane Whisper', () => {
  const woven = Object.keys(JSON.parse(readFileSync('docs/photography/fabric-masks/savane-weave.json', 'utf8')))
  const views = [...colourConfigurations, ...Object.keys(fabricStudies).map(id => getStudyView(id).model)]
  const images = views.flatMap(({ key, colours }) => colours.map(colour => ({ key, image: colour.image })))
  expect(images.filter(({ image }) => /-savane-whisper-v[78]\.webp$/.test(image)).map(({ key }) => key).sort()).toEqual(woven.sort())
  for (const { image } of images) expect(existsSync('public' + image), image).toBe(true)
})

it('ties every fabric study to one public product and to the exact photograph it was made from', async () => {
  expect(Object.keys(fabricStudies)).not.toEqual([])
  for (const [id, study] of Object.entries(fabricStudies)) {
    const products = publicSearchProducts.filter(product => product.id === id)
    expect(products, id).toHaveLength(1)
    expect(productColourViews[id], id).toBeUndefined()
    expect([approvedWhitePhoto(id), approvedWhitePhoto(chairSets[id]), products[0].images[0]], id).toContain(study.original)
    const original = await sharp('public' + study.original).metadata()
    const { model } = getStudyView(id)
    expect(model.colours.map(colour => colour.name)).toEqual(study.colours)
    for (const colour of model.colours) {
      expect(colour.swatch, colour.name).toMatch(/^\/materials\/(sunbrella|fabric)\//)
      expect(colour.image).toMatch(new RegExp(`^/product-images/studio/${study.key}-${colour.name.toLowerCase().replaceAll(' ', '-')}-v[5678]\\.webp$`))
      for (const width of [400, 800]) expect(existsSync('public' + colour.image.replace('.webp', `-w${width}.webp`)), colour.image).toBe(true)
      const preview = await sharp('public' + colour.image).metadata()
      expect([preview.width, preview.height], colour.image).toEqual([original.width, original.height])
    }
  }
  // Both of its fabrics have a picture of their own.
  expect(fabricStudies['crete-sun-lounger']).toBeUndefined()
  expect(getStudyView('berlin', 'Sooty')).toBeNull()
  // Every study is in a base colour: nothing outside the confirmed fabrics.
  const base = ['Lead Chine', 'Sooty', 'Nature Grey', 'Savane Whisper', 'Lungo 002']
  for (const study of Object.values(fabricStudies)) for (const name of study.colours) expect(base).toContain(name)
}, 30000)

it('shows the Duna set in beige aluminium and leaves everything else as photographed', async () => {
  const pixels = async file => {
    const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
    return { size: [info.width, info.height], at: ([x, y]) => [0, 1, 2].map(c => data[(y * info.width + x) * info.channels + c]) }
  }
  const apart = (a, b) => Math.max(...a.map((value, c) => Math.abs(value - b[c])))
  const metal = [[708, 308], [800, 398], [481, 320], [620, 300], [1215, 300]]
  const fabric = [[620, 130], [620, 270], [400, 300]]
  const other = { wood: [400, 242], rope: [208, 190], top: [800, 203], foot: [232, 458], background: [60, 60] }

  const product = publicSearchProducts.find(({ id }) => id === 'duna')
  const { original } = fabricStudies.duna
  expect([product.img, product.photographedFrame, product.photosByFrame, product.studyFrames]).toEqual([original, 'Beige', { Beige: [original] }, ['Beige']])
  // The photograph of the brown set, no longer offered, is only the source of this picture.
  const photo = await pixels('docs/photography/originals/duna-brown.webp')
  const beige = await pixels('public' + original)
  expect(beige.size).toEqual(photo.size)
  for (const point of metal) expect(apart(beige.at(point), [173, 162, 147]), `${point}: ${beige.at(point)}`).toBeLessThan(14)
  for (const point of [...fabric, ...Object.values(other)]) expect(apart(beige.at(point), photo.at(point)), String(point)).toBeLessThan(4)
  for (const colour of getStudyView('duna').model.colours) {
    const preview = await pixels('public' + colour.image)
    for (const point of metal) expect(apart(preview.at(point), beige.at(point)), `${colour.name} frame ${point}`).toBeLessThan(10)
    for (const [name, point] of Object.entries(other)) expect(apart(preview.at(point), photo.at(point)), `${colour.name} ${name}`).toBeLessThan(10)
  }
})

it('shows a Seville study with the white frame left as photographed', async () => {
  render(<MemoryRouter initialEntries={['/en/product/seville']}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: 'Sooty', exact: true }))
  expect(mainImage().getAttribute('src')).toContain('study-seville-sooty')
  // The arm frames stay white: sample the left armrest's upright in the study.
  const { data, info } = await sharp('public/product-images/studio/study-seville-sooty-v5.webp').raw().toBuffer({ resolveWithObject: true })
  const at = (x, y) => [0, 1, 2].map(c => data[(y * info.width + x) * info.channels + c])
  const frame = at(495, 680)
  expect(Math.min(...frame), String(frame)).toBeGreaterThan(200)
})

it('keeps a fabric that is chosen in the instant the page appears', async () => {
  // With its parts loaded beforehand the page appears in one go, as on a quick connection.
  await import('../pages/status-concept-product-detail')
  const sooty = () => [...document.querySelectorAll('.colour-product-picker button')].find(button => button.textContent.includes('Sooty'))
  const clicked = new Promise(resolve => {
    const watcher = new MutationObserver(() => {
      const button = sooty()
      if (!button) return
      watcher.disconnect()
      button.click()
      resolve()
    })
    watcher.observe(document.body, { childList: true, subtree: true })
  })
  render(<MemoryRouter initialEntries={['/en/product/seville']}><App /></MemoryRouter>)
  await clicked
  await waitFor(() => {
    expect(sooty().getAttribute('aria-pressed')).toBe('true')
    expect(mainImage().getAttribute('src')).toContain('study-seville-sooty')
  })
})

it('covers the palest cushions completely and leaves the frames as photographed', async () => {
  const sample = async (file, x, y) => {
    const { data, info } = await sharp('public/product-images/' + file).raw().toBuffer({ resolveWithObject: true })
    return [0, 1, 2].map(c => data[(y * info.width + x) * info.channels + c])
  }
  // Near-white in the photographs, so a loose mask leaves white patches here.
  for (const [id, points] of Object.entries(PALE_FABRIC)) {
    for (const [x, y] of points) {
      const sooty = await sample(getStudyView(id, 'Sooty').colour.image.replace('/product-images/', ''), x, y)
      expect(Math.max(...sooty), `${id} ${x},${y}: ${sooty}`).toBeLessThan(120)
    }
  }
  for (const [id, photo, x, y] of FRAMES) {
    const before = await sample(photo, x, y)
    const after = await sample(`studio/${fabricStudies[id].key}-sooty-v5.webp`, x, y)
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
  const sooty = await screen.findByRole('button', { name: 'Sooty', exact: true })
  const original = mainImage().getAttribute('src')
  expect(original).toContain('S01')
  fireEvent.click(sooty)
  expect(mainImage().getAttribute('src')).toContain('study-athens-sooty')
  expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))).toContain('Fabric Sooty 3758')
  expect(screen.getByText('Colours are approximate.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Reset', exact: true }))
  expect(mainImage().getAttribute('src')).toBe(original)
  expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))).not.toContain('Sooty')
})

it('opens a shared fabric link on the studied photograph, also for lounge sets', async () => {
  render(<MemoryRouter initialEntries={['/en/product/dakkar?fabric=10040']}><App /></MemoryRouter>)
  const nature = await screen.findByRole('button', { name: 'Nature Grey', exact: true })
  expect(nature.getAttribute('aria-pressed')).toBe('true')
  expect(mainImage().getAttribute('src')).toContain('study-dakkar-nature-grey')
  expect(screen.queryByText(/Fabric sample only/)).toBeNull()
})

it('shows another frame on the first photograph, whichever is open, and goes back to the same gallery', async () => {
  render(<MemoryRouter initialEntries={['/en/product/bern-dining-armchair']}><App /></MemoryRouter>)
  const frames = await screen.findByRole('group', { name: 'Frame finish' })
  const thumbs = () => [...document.querySelectorAll('.rd-thumbs img')].map(image => image.getAttribute('src'))
  const before = thumbs()
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[2])
  fireEvent.click([...frames.querySelectorAll('button')].find(button => button.textContent === 'White'))
  expect(mainImage().getAttribute('src')).toBe('/product-images/finishes-bern-chair/white-frame-v1.webp')
  expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))).toContain('Frame to confirm: White')
  expect(document.body.innerHTML).not.toContain('view=')
  fireEvent.click(screen.getByRole('button', { name: 'Clear', exact: true }))
  expect(thumbs()).toEqual(before)
  expect(mainImage().getAttribute('src')).toBe(before[0])
})
