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

it('ties every fabric study to one public product and to the exact photograph it was made from', async () => {
  expect(Object.keys(fabricStudies)).toHaveLength(28)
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
      expect(colour.image).toBe(`/product-images/studio/study-${id}-${colour.name.toLowerCase().replaceAll(' ', '-')}.webp`)
      for (const width of [400, 800]) expect(existsSync('public' + colour.image.replace('.webp', `-w${width}.webp`)), colour.image).toBe(true)
      const preview = await sharp('public' + colour.image).metadata()
      expect([preview.width, preview.height], colour.image).toEqual([original.width, original.height])
    }
  }
  expect(fabricStudies['crete-sun-lounger'].colours).toEqual(['Lead Chine'])
  expect(getStudyView('berlin', 'Sooty')).toBeNull()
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
