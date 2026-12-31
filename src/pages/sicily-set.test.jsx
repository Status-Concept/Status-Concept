import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from '../App'
import { canonicalSavedId } from '../data/savedViews'
import { sicilyPartNames, SICILY_PARTS } from '../data/sicilyModules'
import { bespokeMessage, selectionFromProduct } from '../utils/bespoke'

const slow = { timeout: 10000 }
const SET = 'sicily-modular-set'
const LIST = 'status_concept_favorites'
const open = (address, state) => render(<MemoryRouter initialEntries={[{ ...toLocation(address), state }]}><App /></MemoryRouter>)
const toLocation = address => { const [pathname, search = ''] = address.split('?'); return { pathname, search: search && '?' + search } }
const stored = () => JSON.parse(localStorage.getItem(LIST) || '[]')
const message = () => new URL(screen.getAllByRole('link', { name: /WhatsApp/ })[0].href).searchParams.get('text')

beforeEach(() => localStorage.clear())
afterEach(cleanup)

it.each(['en', 'pt'])('links and saves each module by itself from the page of the whole set (%s)', async lang => {
  const pt = lang === 'pt'
  open(`/${lang}/product/${SET}/`)
  await screen.findByRole('heading', { level: 1 }, slow)
  const heart = () => document.querySelector('.terrace-save button')
  fireEvent.click(heart())
  expect(stored().map(({ id }) => id)).toEqual([SET])
  SICILY_PARTS.forEach((part, index) => {
    fireEvent.click(document.querySelectorAll('.rd-thumbs button')[index + 1])
    expect(heart().textContent).not.toMatch(/Remove|Retirar/)
    expect(message()).toContain(sicilyPartNames[part][pt ? 1 : 0])
    expect(message()).toContain('part=' + part)
    fireEvent.click(heart())
  })
  expect(stored().map(({ name }) => name)).toEqual([expect.stringContaining('Sicily'), ...SICILY_PARTS.map(part => sicilyPartNames[part][pt ? 1 : 0])])
  expect(stored().slice(1).every(({ configuration }) => !configuration)).toBe(true)
}, 20000)

it('edits a saved set: unchanged, or into one module that the page names first', async () => {
  localStorage.setItem(LIST, JSON.stringify([{ id: SET, productId: SET, name: 'Sicily Modular Set', quantity: 2, note: 'By the pool' }]))
  open(`/en/product/${SET}/`, { editChoice: SET })
  const button = await screen.findByRole('button', { name: 'Save changes' }, slow)
  expect(button.disabled).toBe(false)
  fireEvent.click(document.querySelectorAll('.rd-thumbs button')[2])
  expect(screen.getByText('This will save: Sicily Centre Module')).toBeTruthy()
  fireEvent.click(button)
  expect(stored()[0]).toMatchObject({ name: 'Sicily Centre Module', quantity: 2, note: 'By the pool' })
}, 20000)

it('knows the modules that were saved by the number of their photograph', () => {
  const page = '/product/' + SET
  expect(canonicalSavedId(SET)).toBe(SET)
  expect(canonicalSavedId(page + '?view=1')).toBe(page + '?part=centre&view=1')
  expect(canonicalSavedId(page + '?view=2&fabric=002')).toBe(page + '?part=ottoman&view=2&fabric=002')
  expect(canonicalSavedId(page + '?fabric=002')).toBe(page + '?part=corner&fabric=002')
})

it('keeps the arrangement of a piece in the request made in Materials', () => {
  const choices = query => selectionFromProduct(new URLSearchParams(query), {})
  const ask = (query, pt) => bespokeMessage(new URLSearchParams({ bespoke: '1', ...choices(query) }), pt)
  expect(ask('piece=berlin-modular-sofa&view=1')).toMatch(/Berlin Modular Sofa · U-shaped sofa\.[\s\S]*view=1/)
  expect(ask('piece=berlin-modular-sofa&view=1', true)).toContain('Sofá em U')
  expect(ask('piece=oxford&view=1')).toContain('Daybed without parasol')
  // Another angle of the same piece is not another arrangement.
  expect(choices('piece=berlin-armchair&view=1').view).toBeUndefined()
  expect(choices('piece=berlin-modular-sofa&view=9').view).toBeUndefined()
})
