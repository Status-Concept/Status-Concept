import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'
import { canonicalSavedId } from '../data/savedViews'
import { currentPhoto, savedState } from '../utils/terrace'

// The single and the double Bali are one product. The size changes the photograph, and each keeps its fabrics and frames.
const Address = () => { const { pathname, search } = useLocation(); return <output data-testid="address">{pathname + search}</output> }
const address = () => screen.getByTestId('address').textContent
const open = async path => {
  render(<MemoryRouter initialEntries={[path]}><App /><Address /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1 }, { timeout: 10000 })
}
const shown = () => document.querySelector('.rd-desktop-main-image img').getAttribute('src')
const press = name => fireEvent.click(screen.getAllByRole('button', { name })[0])

const SIZES = { double: ['Double', 'Dupla'], single: ['Single', 'Individual'] }
const size = (label, key) => fireEvent.change(screen.getByRole('combobox', { name: label }), { target: { value: SIZES[key][0] } })

afterEach(() => { cleanup(); localStorage.clear() })

it('changes between the single and the double on one page', async () => {
  await open('/en/product/bali/')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bali Sun Lounger')
  expect(shown()).toContain('single-v3-studio')
  size('Size', 'double')
  await waitFor(() => expect(shown()).toContain('double-v2-studio'))
  expect(address()).toBe('/en/product/bali/?finish=double')
  size('Size', 'single')
  await waitFor(() => expect(shown()).toContain('single-v3-studio'))
})

it.each([['en', /small side table/], ['pt', /mesa de apoio/]])('speaks of the side table only beside the photograph that shows it (%s)', async (lang, note) => {
  const says = () => [...document.querySelectorAll('main .rd-lede')].some(line => note.test(line.textContent))
  await open(`/${lang}/product/bali/`)
  expect(says()).toBe(true)
  cleanup()
  await open(`/${lang}/product/bali/?finish=double`)
  await waitFor(() => expect(shown()).toContain('double-v2-studio'))
  expect(says()).toBe(false)
})

it.each([
  ['', 'White', 'bali-single-white-frame', 'v2'], ['', 'Permateak', 'bali-single-permateak-frame', 'v2'],
  ['?finish=double', 'Charcoal', 'bali-double-charcoal-frame', 'v1'], ['?finish=double', 'Permateak', 'bali-double-permateak-frame', 'v1'],
])('shows each frame and fabric in its own size (%s %s)', async (search, frame, file, version) => {
  await open('/en/product/bali/' + search)
  press(new RegExp(`^${frame}`))
  await waitFor(() => expect(shown()).toContain(`${file}-${version}`))
  press('Sooty')
  await waitFor(() => expect(shown()).toContain(`${file}-sooty-${version}`))
})

it.each([
  ['/en/product/bali-double-sun-lounger/', '/en/product/bali/?finish=double', 'double-v2-studio'],
  ['/pt/product/bali-double-sun-lounger/', '/pt/product/bali/?finish=double', 'double-v2-studio'],
  ['/product/bali-double-sun-lounger?frame=Beige', undefined, 'bali-double-beige-frame-v1'],
])('opens the double from its old address %s', async (old, today, file) => {
  await open(old)
  await waitFor(() => expect(shown()).toContain(file))
  if (today) expect(address()).toBe(today)
  const chosen = screen.getByRole('combobox', { name: old.startsWith('/pt') ? 'Tamanho' : 'Size' })
  expect(chosen.selectedOptions[0].textContent).toBe(SIZES.double[old.startsWith('/pt') ? 1 : 0])
})

it.each([
  ['bali-double-sun-lounger', '/product/bali?finish=double', 'double-v2-studio'],
  ['/product/bali-double-sun-lounger?fabric=3758&frame=Charcoal', '/product/bali?finish=double&fabric=3758&frame=Charcoal', 'bali-double-charcoal-frame-sooty-v1'],
  ['bali', '/product/bali?finish=single', 'single-v3-studio'],
  ['/product/bali?frame=White', '/product/bali?finish=single&frame=White', 'bali-single-white-frame-v2'],
])('keeps the lounger that was saved as %s', async (old, today, file) => {
  expect(canonicalSavedId(old)).toBe(today)
  const saved = { id: today, route: today }
  expect(savedState(saved)).toBe('offered')
  expect(currentPhoto(saved)).toContain(file)
  if (today.includes('Charcoal')) {
    const { terraceMessage } = await import('../utils/terrace')
    const message = terraceMessage([{ ...saved, name: 'Bali' }], false)
    expect(message.split('\n')[1]).toContain('Charcoal')
    expect(message.split('\n')[1]).toContain('Sooty')
  }
  // The page knows that this very piece is in the list.
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: old, route: old.startsWith('/') ? old : '/product/' + old, name: 'Bali' }]))
  await open('/en' + today)
  expect(await screen.findByRole('button', { name: /Remove from My Terrace/ })).toBeTruthy()
})

it.each([
  ['en', 'Single sun lounger', 'Ask for dimensions'], ['pt', 'Espreguiçadeira individual', 'Pedir medidas'],
])('says whose size it is, and asks for the one of the double (%s)', async (lang, single, ask) => {
  await open(`/${lang}/product/bali/`)
  expect(document.querySelector('#product-dimensions').textContent).toContain(single)
  expect(document.querySelector('#product-dimensions').textContent).toContain('90 cm')
  expect(screen.queryByRole('link', { name: ask })).toBeNull()
  cleanup()
  await open(`/${lang}/product/bali/?finish=double`)
  expect(document.querySelector('#product-dimensions')).toBeNull()
  expect(document.querySelector('main').textContent).not.toContain('90 cm')
  expect(screen.getByRole('link', { name: ask })).toBeTruthy()
})

it('takes the size, the fabric and the frame to the finishes page, on a material the piece has', async () => {
  const link = () => new URL(screen.getByRole('link', { name: 'Explore bespoke finishes' }).getAttribute('href'), 'http://x').searchParams
  await open('/en/product/bali/?finish=double&fabric=3758&frame=Beige')
  expect(Object.fromEntries(link())).toEqual({ piece: 'bali', sample: 'Sooty', frame: 'Beige', finish: 'double' })
  cleanup()
  await open('/en/product/lisbon-dining-armchair/')
  expect(link().get('material')).toBe('rope')
  for (const id of ['tokyo-coffee-table', 'conrad-side-table', 'u-shaped-side-table']) {
    cleanup()
    await open(`/en/product/${id}/`)
    expect(link().get('material'), id).toBe('base')
  }
})
