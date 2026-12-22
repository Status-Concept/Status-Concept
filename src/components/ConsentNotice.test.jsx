import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it } from 'vitest'
import ConsentNotice from './ConsentNotice'
import TranslationLayer from './TranslationLayer'

// The translation layer only reads the page inside #root.
const show = (path = '/pt') => {
  const container = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }))
  render(<MemoryRouter initialEntries={[path]}><TranslationLayer /><ConsentNotice /></MemoryRouter>, { container })
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  document.getElementById('root')?.remove()
})

it('informs once and remembers that it was read', () => {
  show()
  expect(screen.getByText(/Este site guarda no seu navegador apenas o necessário/)).toBeTruthy()
  expect(screen.getAllByRole('button')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: 'Percebi' }))
  expect(localStorage.getItem('cookie_consent')).toBe('acknowledged')
  expect(document.querySelector('.cookie-banner')).toBeNull()
})

it.each(['accepted', 'rejected', 'acknowledged'])('does not come back for a visitor who answered %s', answer => {
  localStorage.setItem('cookie_consent', answer)
  show()
  expect(document.querySelector('.cookie-banner')).toBeNull()
})

it('speaks English on the English pages', async () => {
  show('/en')
  expect(await screen.findByRole('button', { name: 'Got it' })).toBeTruthy()
  expect(screen.getByText(/This site only stores in your browser what it needs to work/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeTruthy()
})
