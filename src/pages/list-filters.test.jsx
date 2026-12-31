import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'
import { SHADE_FAMILIES } from '../data/shadeFamilies'
import { shadeModels } from '../data/shadeModels'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))
afterEach(cleanup)
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

it('says that the filters hide what the search found, and takes them off', async () => {
  open('/en/products/dining/?q=laguna&family=reno')
  expect(await screen.findByRole('heading', { name: 'No pieces with these filters' })).toBeTruthy()
  expect(screen.queryByText('No results for')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Clear the filters' }))
  expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0)
}, 20000)

it('offers in a search only the collections that have a piece in it', async () => {
  open('/en/products/dining/?q=laguna')
  await screen.findAllByRole('article')
  fireEvent.click(screen.getByRole('button', { name: /filter/i }))
  const values = [...document.querySelectorAll('.catalogue-filter-panel, .catalogue-bar, form')].flatMap(node => [...node.querySelectorAll('[value]')].map(option => option.value))
  expect(values).not.toContain('reno')
}, 20000)

it('lists the parasols of a type as the page of the maker does', async () => {
  open('/en/products/shade/?family=side-mast-parasols')
  await screen.findAllByRole('article')
  for (const name of ['Fortano', 'Sfera']) expect(screen.getAllByText(new RegExp(name, 'i')).length).toBeGreaterThan(0)
  const known = new Set(shadeModels.map(({ id }) => id))
  for (const id of Object.values(SHADE_FAMILIES).flat()) expect(known.has(id), id).toBe(true)
}, 20000)

it('says how many pieces a frame filter leaves out because their material is not known', async () => {
  open('/en/products/lounge/?subcat=aluminium')
  await screen.findAllByRole('article')
  expect(screen.getByText(/^\d+ pieces are not in this list/)).toBeTruthy()
  cleanup()
  open('/en/products/lounge/?subcat=rope')
  await screen.findAllByRole('article')
  expect(screen.queryByText(/not in this list/)).toBeNull()
}, 20000)
