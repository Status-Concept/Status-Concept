import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import sharp from 'sharp'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { cardSelection } from '../utils/cardSelection'
import { baseFrames } from './variants'

const id = 'local-product-d4a5fba0f1ba'
const product = publicSearchProducts.find(item => item.id === id)
const studio = name => `/product-images/studio/miami-${name}.webp`
const pictures = [studio('lead-chine-v5'), studio('nature-grey-v5'), studio('sooty-v5'),
  ...['white', 'charcoal', 'beige'].flatMap(frame => ['lead-chine', 'nature-grey', 'sooty'].map(fabric => studio(`${frame}-frame-${fabric}-v1`)))]
const DARK_TOP = { left: 440, top: 552, width: 90, height: 24 }
const LIGHT_TOP = { left: 680, top: 604, width: 70, height: 24 }
const shown = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
const pressed = name => screen.getByRole('button', { name, exact: true }).getAttribute('aria-pressed')

afterEach(cleanup)

it('opens in a fabric that can be chosen, and chosen again', async () => {
  render(<MemoryRouter initialEntries={['/en/product/' + id]}><App /></MemoryRouter>)
  const fabrics = await screen.findByRole('group', { name: 'Fabric colour' })
  expect(within(fabrics).getAllByRole('button').map(button => button.textContent)).toEqual(['Lead Chiné', 'Nature Grey', 'Sooty'])
  expect([shown(), pressed('Lead Chiné')]).toEqual([studio('lead-chine-v5'), 'true'])
  // It is the opening colour, so there is nothing to go back to.
  expect(screen.queryByRole('button', { name: 'Original', exact: true })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Sooty', exact: true }))
  await waitFor(() => expect(shown()).toBe(studio('sooty-v5')))
  expect([pressed('Lead Chiné'), pressed('Sooty')]).toEqual(['false', 'true'])
  fireEvent.click(screen.getByRole('button', { name: 'Lead Chiné', exact: true }))
  await waitFor(() => expect(shown()).toBe(studio('lead-chine-v5')))
  expect(pressed('Lead Chiné')).toBe('true')
})

it('shows the aluminium in every base colour, in the fabric that is open', async () => {
  render(<MemoryRouter initialEntries={['/pt/product/' + id]}><App /></MemoryRouter>)
  const frames = await screen.findByRole('group', { name: 'Acabamento da estrutura' })
  expect(within(frames).getAllByRole('button')).toHaveLength(baseFrames.length)
  fireEvent.click(within(frames).getByRole('button', { name: 'Branco', exact: true }))
  await waitFor(() => expect(shown()).toBe(studio('white-frame-lead-chine-v1')))
  fireEvent.click(screen.getByRole('button', { name: 'Nature Grey', exact: true }))
  await waitFor(() => expect(shown()).toBe(studio('white-frame-nature-grey-v1')))
  // The photographed finish.
  fireEvent.click(within(frames).getByRole('button', { name: 'Permateak', exact: true }))
  await waitFor(() => expect(shown()).toBe(studio('nature-grey-v5')))
})

it.each([
  ['en', id, 'This picture shows Lead Chiné.'], ['pt', id, 'Esta imagem mostra o tecido Lead Chiné.'],
  ['en', 'tahiti-2', 'This picture shows Lead Chiné.'], ['pt', 'antalya-daybed', 'Esta imagem mostra o tecido Lead Chiné.'],
])('names the fabric of the setting (%s, %s)', async (lang, product, note) => {
  render(<MemoryRouter initialEntries={[`/${lang}/product/${product}`]}><App /></MemoryRouter>)
  await screen.findByRole('group', { name: lang === 'pt' ? 'Cor do tecido' : 'Fabric colour' })
  expect(document.body.textContent).not.toContain(note)
  const views = document.querySelectorAll('.rd-thumbs .rd-thumb')
  fireEvent.click(views[views.length - 1])
  await waitFor(() => expect(document.body.textContent).toContain(note))
})

it('is found, listed and saved in the colour its page opens in', () => {
  expect([product.img, product.images, product.photographedFabric]).toEqual([pictures[0], [pictures[0]], 'Lead Chine'])
  expect(cardSelection(product, false)).toMatchObject({ id: `/product/${id}?fabric=3756`, img: pictures[0], fabric: 'Lead Chine' })
})

it('has the same two ceramic tops in every picture', async () => {
  const mean = async (file, box) => {
    const data = await sharp('public' + file).extract(box).removeAlpha().raw().toBuffer()
    return [0, 1, 2].map(c => data.reduce((sum, value, i) => (i % 3 === c ? sum + value : sum), 0) / (data.length / 3))
  }
  for (const file of pictures) {
    const [dark, light] = [await mean(file, DARK_TOP), await mean(file, LIGHT_TOP)]
    expect(Math.max(...dark), file).toBeLessThan(145)
    expect(Math.min(...light), file).toBeGreaterThan(190)
    for (const top of [dark, light]) expect(Math.max(...top) - Math.min(...top), file).toBeLessThan(14)
  }
})
