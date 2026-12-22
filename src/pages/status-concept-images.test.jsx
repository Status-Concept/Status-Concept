import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import App from '../App'

// jsdom has no modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterAll(() => {
  delete HTMLDialogElement.prototype.showModal
  delete HTMLDialogElement.prototype.close
})
afterEach(cleanup)

it.each([['en', 'Photograph', 'Open Photograph'], ['pt', 'Fotografia', 'Abrir Fotografia']])('titles a photograph without a name in %s', async (lang, title, open) => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: /full archive|arquivo completo/ }, { timeout: 15000 }))
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'dsc' } })
  const titles = () => [...document.querySelectorAll('.images-grid h2')].map(heading => heading.textContent)
  await waitFor(() => expect(titles()).toContain(title))
  // Several photographs share the title and each one still has its card.
  expect(titles().filter(text => text === title).length).toBeGreaterThan(5)
  expect(titles().filter(text => !text || /^dsc/i.test(text))).toEqual([])
  fireEvent.click(screen.getAllByRole('button', { name: open })[0])
  expect((await screen.findByRole('dialog', { name: title })).querySelector(`img[alt="${title}"]`)).toBeTruthy()
})
