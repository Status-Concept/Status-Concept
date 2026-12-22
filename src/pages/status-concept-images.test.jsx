import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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

it.each([
  ['en', 'dra5000', 'Teak Kitchen with 6 Burner Barbecue and Single Fridge', 'Open'],
  ['pt', 'dra5000', 'Cozinha em teca com barbecue de 6 queimadores e frigorífico simples', 'Abrir'],
  ['pt', 'frigorifico simples', 'Cozinha em teca com barbecue de 6 queimadores e frigorífico simples', 'Abrir'],
])('titles a photograph by what it shows in %s when searching for %s', async (lang, query, title, open) => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: /full archive|arquivo completo/ }, { timeout: 15000 }))
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: query } })
  const titles = () => [...document.querySelectorAll('.images-grid h2')].map(heading => heading.textContent)
  await waitFor(() => expect(titles()).toContain(title))
  expect(titles().filter(text => !text || /^(?:dsc|dra\d)/i.test(text))).toEqual([])
  fireEvent.click(screen.getAllByRole('button', { name: `${open} ${title}` })[0])
  expect((await screen.findByRole('dialog', { name: title })).querySelector(`img[alt="${title}"]`)).toBeTruthy()
})

it('shows every photograph again when the chosen letter does not exist in the other language', async () => {
  render(<MemoryRouter initialEntries={['/en/images']}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('button', { name: /full archive/ }, { timeout: 15000 }))
  fireEvent.click(await screen.findByRole('button', { name: 'W' }))
  await waitFor(() => expect(document.querySelector('.images-grid h2').textContent).toMatch(/^W/))
  fireEvent.click(screen.getByRole('button', { name: 'EN · Choose language' }))
  fireEvent.click(within(screen.getByRole('group', { name: 'Languages' })).getByRole('button', { name: /pt/i }))
  await screen.findByRole('group', { name: 'Filtrar por letra' })
  await waitFor(() => expect(document.querySelectorAll('.images-grid h2').length).toBeGreaterThan(10))
})
