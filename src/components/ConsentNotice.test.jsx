import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it } from 'vitest'
import ConsentNotice from './ConsentNotice'

const show = (path = '/pt') => render(<MemoryRouter initialEntries={[path]}><ConsentNotice /></MemoryRouter>)

beforeEach(() => localStorage.clear())
afterEach(cleanup)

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

it('speaks English on the English pages', () => {
  show('/en')
  expect(screen.getByRole('button', { name: 'Got it' })).toBeTruthy()
  expect(screen.getByText(/This site only stores in your browser what it needs to work/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeTruthy()
})

it('gives the keyboard to the page when the notice goes away', () => {
  document.body.insertAdjacentHTML('beforeend', '<div id="main" tabindex="-1"></div>')
  show()
  const button = screen.getByRole('button', { name: 'Percebi' })
  button.focus()
  fireEvent.click(button)
  expect(document.activeElement.id).toBe('main')
  document.getElementById('main').remove()
})
