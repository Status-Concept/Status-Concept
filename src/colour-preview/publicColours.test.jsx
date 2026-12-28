import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { getColourTarget, localColourPages } from './targets'
import { fabrics } from '../data/fabrics'

afterEach(cleanup)

it.each([
  '/en/product/berlin-modular-sofa', '/en/product/sicily-modular-set?part=centre',
  '/en/colour-preview?model=berlin', '/pt/colour-preview?model=sicily',
])('uses the central supplier sample images for the fabric buttons at %s', async path => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  const group = await screen.findByRole('group', { name: path.startsWith('/pt/') ? 'Cor do tecido' : 'Fabric colour' })
  const buttons = [...group.querySelectorAll('button')]
  expect(buttons).toHaveLength(3)
  for (const button of buttons) {
    const fabric = fabrics.find(item => item.name === button.textContent.trim().replace('Lead Chiné', 'Lead Chine'))
    const sample = button.querySelector('.fabric-texture img')
    expect(sample, fabric.name).not.toBeNull()
    const root = fabric.image.replace('/materials/', '/materials/detail/').replace('.webp', '-chip-')
    expect(sample.getAttribute('src')).toBe(root + '1x.webp')
    expect(sample.getAttribute('srcset')).toBe(root + '2x.webp 2x, ' + root + '3x.webp 3x')
    expect(sample.getAttribute('alt')).toBe('')
    expect(sample.getAttribute('aria-hidden')).toBe('true')
  }
})

it('offers both fabric finishes on the identified Luanda armchair without changing fixed Luanda combinations', async () => {
  for (const id of ['local-product-0b480251a4ef', 'local-product-7794651d9fa7', 'local-product-cca8c97d28dc', 'local-product-2b4c98b554df']) expect(getColourTarget(id)).toBeNull()
  render(<MemoryRouter initialEntries={['/en/product/local-product-79d24eb70f26']}><App /></MemoryRouter>)
  const lead = await screen.findByRole('button', { name: 'Lead Chiné', exact: true })
  const image = screen.getByRole('button', { name: 'Open full-size photo' }).querySelector('img')
  const original = image.getAttribute('src')
  expect(original).toContain('/catalogue-photos/luanda-chair-1.webp')
  fireEvent.click(lead)
  expect(image.getAttribute('src')).toContain('/product-images/studio/luanda-armchair-lead-chine-v5.webp')
  expect(screen.queryByText(/original navy cushion/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Nature Grey', exact: true }))
  expect(image.getAttribute('src')).toContain('/product-images/studio/luanda-armchair-nature-grey-v5.webp')
  fireEvent.click(screen.getByRole('button', { name: 'Original', exact: true }))
  expect(image.getAttribute('src')).toBe(original)
})

it('makes every approved configuration discoverable exactly once', () => {
  for (const id of Object.keys(localColourPages)) {
    const products = publicSearchProducts.filter(product => product.id === id)
    expect(products, id).toHaveLength(1)
    expect(products[0].images.length, id).toBeGreaterThan(0)
    expect(products[0].img, id).toBeTruthy()
  }
})

it('shows independently selected fabric and frame finishes together and carries both into enquiries', async () => {
  render(<MemoryRouter initialEntries={['/en/product/gibraltar']}><App /></MemoryRouter>)
  const base = await screen.findByRole('group', { name: 'Frame finish' })
  expect(within(base).getAllByRole('button').map(button => button.textContent)).toEqual(['White', 'Charcoal', 'Permateak', 'Beige'])
  expect(screen.getByText('Choose a colour to see it on the piece.')).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Nature Grey', exact: true }))
  const image = screen.getByRole('button', { name: 'Open full-size photo' }).querySelector('img')
  expect(image.getAttribute('src')).toBe('/product-images/studio/gibraltar-nature-grey-v6.webp')
  const teak = within(base).getByRole('button', { name: 'Permateak' })
  fireEvent.click(teak)
  expect(image.getAttribute('src')).toBe('/product-images/studio/gibraltar-permateak-frame-nature-grey-v2.webp')
  expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))).toContain('Fabric Nature Grey 10040 · Frame to confirm: Permateak')
  expect(screen.getByText('Colour study made from the photographs. Check it against a physical sample.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Original', exact: true }))
  expect(decodeURIComponent(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].getAttribute('href'))).not.toContain('Nature Grey')
  expect(image.getAttribute('src')).toBe('/product-images/studio/gibraltar-permateak-frame-v2.webp')
  // The photograph shows a charcoal frame, so that finish is the photograph itself.
  fireEvent.click(within(base).getByRole('button', { name: 'Charcoal' }))
  expect(image.getAttribute('src')).toContain('base-gibraltar-v3')
  expect(screen.getByText('Photographed finish')).toBeTruthy()
  fireEvent.click(teak)
  expect(teak.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(teak.getAttribute('aria-pressed')).toBe('false')
  expect(screen.getAllByRole('link', { name: /^WhatsApp us/ })[0].href).not.toContain('Permateak')
})
