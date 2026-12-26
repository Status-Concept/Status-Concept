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
  expect(shown()).toContain('single-v2-studio')
  size('Size', 'double')
  await waitFor(() => expect(shown()).toContain('double-v2-studio'))
  expect(address()).toBe('/en/product/bali/?finish=double')
  size('Size', 'single')
  await waitFor(() => expect(shown()).toContain('single-v2-studio'))
})

it.each([['en', /small side table/], ['pt', /mesa de apoio/]])('speaks of the side table only beside the photograph that shows it (%s)', async (lang, note) => {
  const says = () => [...document.querySelectorAll('main .rd-lede')].some(line => note.test(line.textContent))
  await open(`/${lang}/product/bali/`)
  expect(says()).toBe(true)
  cleanup()
  await open(`/${lang}/product/bali/?finish=double`)
  await waitFor(() => expect(shown()).toContain('double-v2-studio'))
  expect(says()).toBe(false)
  cleanup()
  await open(`/${lang}/product/bali/?frame=White`)
  await waitFor(() => expect(shown()).toContain('bali-single-white-frame'))
  expect(says()).toBe(false)
})

it.each([
  ['', 'White', 'bali-single-white-frame'], ['', 'Permateak', 'bali-single-permateak-frame'],
  ['?finish=double', 'Charcoal', 'bali-double-charcoal-frame'], ['?finish=double', 'Permateak', 'bali-double-permateak-frame'],
])('shows each frame and fabric in its own size (%s %s)', async (search, frame, file) => {
  await open('/en/product/bali/' + search)
  press(new RegExp(`^${frame}`))
  await waitFor(() => expect(shown()).toContain(file + '-v1'))
  press('Sooty')
  await waitFor(() => expect(shown()).toContain(file + '-sooty-v1'))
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
  ['bali', '/product/bali?finish=single', 'single-v2-studio'],
  ['/product/bali?frame=White', '/product/bali?finish=single&frame=White', 'bali-single-white-frame-v1'],
])('keeps the lounger that was saved as %s', async (old, today, file) => {
  expect(canonicalSavedId(old)).toBe(today)
  const saved = { id: today, route: today }
  expect(savedState(saved)).toBe('offered')
  expect(currentPhoto(saved)).toContain(file)
  // The page knows that this very piece is in the list.
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: old, route: old.startsWith('/') ? old : '/product/' + old, name: 'Bali' }]))
  await open('/en' + today)
  expect(await screen.findByRole('button', { name: /Remove from My Terrace/ })).toBeTruthy()
})
