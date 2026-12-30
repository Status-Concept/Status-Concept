import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'
// Compile the lazy routes before timing interactions, not during the first click.
import './status-concept-favorites'
import './status-concept-product-detail'

const key = 'status_concept_favorites'
async function open(lang, items = [{ id: 'oxford' }, { id: 'luanda' }]) {
  localStorage.setItem(key, JSON.stringify(items))
  render(<MemoryRouter initialEntries={['/' + lang + '/favorites']}><App /></MemoryRouter>)
  return (await screen.findAllByRole('article', {}, { timeout: 5000 })).map(piece => within(piece))
}

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

it.each(['en', 'pt'])('opens a note on its own piece and returns focus after editing (%s)', async lang => {
  const [first, second] = await open(lang)
  expect(screen.queryByRole('textbox')).toBeNull()
  const add = second.getByRole('button', { name: /^(Add note|Adicionar nota):/ })
  expect(add.getAttribute('aria-expanded')).toBe('false')
  fireEvent.click(add)
  const field = second.getByRole('textbox')
  expect(first.queryByRole('textbox')).toBeNull()
  expect(document.activeElement).toBe(field)
  expect(document.getElementById(add.getAttribute('aria-controls')).contains(field)).toBe(true)
  fireEvent.change(field, { target: { value: 'Near the pool' } })
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(document.activeElement).toBe(add)
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(second.getByText(/Near the pool/)).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(key)).map(item => item.note)).toEqual([undefined, 'Near the pool'])
  fireEvent.click(second.getByRole('button', { name: /^(Edit note|Editar nota):/ }))
  expect(second.getByRole('textbox').value).toBe('Near the pool')
  fireEvent.keyDown(field, { key: 'Escape' })
  expect(document.activeElement).toBe(add)
  expect(add.getAttribute('aria-expanded')).toBe('false')
})

it('replaces a Lisbon finish without dropping its quantity or note', async () => {
  const [piece] = await open('en', [{ id: 'local-product-2c87b088d9e8', quantity: 3, note: 'By the pool' }])
  fireEvent.click(piece.getByRole('link', { name: /^Edit options:/ }))
  fireEvent.click(await screen.findByRole('button', { name: '166 cm 6 seats' }, { timeout: 5000 }))
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await screen.findByText('Note: By the pool')
  const items = JSON.parse(localStorage.getItem(key))
  expect(items).toHaveLength(1)
  expect(items[0]).toMatchObject({ quantity: 3, note: 'By the pool', size: '166 cm' })
})

it('clears stale copy feedback after changing a quantity and keeps the failed-copy fallback visible', async () => {
  const [piece] = await open('en', [{ id: 'oxford', quantity: 98, note: 'By the pool' }])
  const writeText = vi.fn().mockResolvedValueOnce().mockRejectedValueOnce(new Error('Unavailable'))
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }))
  const copy = screen.getByRole('button', { name: 'Copy the list' })
  fireEvent.click(copy)
  expect(await screen.findByText(/List copied/)).toBeTruthy()
  expect(writeText.mock.calls[0][0]).toContain('98 × Oxford Daybed')
  const more = piece.getByRole('button', { name: /^Increase quantity/ })
  more.focus()
  fireEvent.click(more)
  expect(more.disabled).toBe(true)
  expect(document.activeElement).toBe(piece.getByRole('button', { name: /^Decrease quantity/ }))
  expect(screen.queryByText(/List copied/)).toBeNull()
  fireEvent.click(copy)
  expect(await screen.findByText(/Could not copy/)).toBeTruthy()
  expect(writeText.mock.calls[1][0]).toContain('99 × Oxford Daybed')
  expect(writeText.mock.calls[1][0]).toContain('Note: By the pool')
  expect(screen.getByRole('link', { name: 'Review enquiry' }).getAttribute('href')).toBe('/en/contact/?enquiry=1&terrace=1')
})

it('keeps clear-all reversible until confirmed and returns the keyboard to the empty list', async () => {
  await open('pt')
  const clear = screen.getByRole('button', { name: 'Limpar seleção' })
  fireEvent.click(clear)
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(document.activeElement).toBe(clear)
  expect(screen.getAllByRole('article')).toHaveLength(2)
  fireEvent.click(clear)
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar e limpar' }))
  expect(screen.queryByRole('article')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'O meu terraço', level: 1 }))
  expect(screen.getByRole('link', { name: 'Explorar mobiliário' })).toBeTruthy()
})
