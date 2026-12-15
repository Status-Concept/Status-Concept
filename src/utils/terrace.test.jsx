import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { terraceItem, selectionLine, terraceMessage } from './terrace'

afterEach(() => { cleanup(); localStorage.clear() })

it('keeps configuration, SKU, quantity, frame and fabric code together', () => {
  const item = terraceItem({ product: { id: 'test' }, name: 'Sofa', part: 'centre', view: 1,
    size: { label: 'Large', sku: 'A1' }, colour: { name: 'Lead Chine' }, frame: 'White',
    configuration: ['Centre module', 'Módulo central'] })
  expect(item.route).toBe('/product/test?part=centre&view=1&fabric=3756&frame=White&size=A1')
  const line = selectionLine({ ...item, quantity: 3 }, true)
  for (const word of ['3 ×', 'Módulo central', '3756', 'SKU A1', 'White']) expect(line).toContain(word)
  expect(terraceMessage([item], false)).toContain('Centre module')
})

it('restores guest variants and existing favourites before requesting a quotation', async () => {
  localStorage.setItem('status_concept_favorites', JSON.stringify([{ id: 'old', name: 'Saved piece' }]))
  const renderAt = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  renderAt('/en/product/berlin-modular-sofa?fabric=3758')
  const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save to My Terrace' }))
  expect(await screen.findByText(/Fabric sample only/, {}, { timeout: 5000 })).toBeTruthy()
  fireEvent.change(screen.getByRole('combobox', { name: 'Frame finish' }), {target:{value:'White'}})
  save()
  fireEvent.click(await screen.findByRole('button', { name: 'Nature Grey' }))
  save()
  cleanup()
  renderAt('/en/favorites')
  expect(await screen.findByText('Saved piece', {}, { timeout: 5000 })).toBeTruthy()
  const items = screen.getAllByRole('article')
  expect(items).toHaveLength(3)
  fireEvent.click(within(items[1]).getByRole('button', {name:'Increase quantity'}))
  const message = new URL(screen.getByRole('link', {name:'WhatsApp'}).href).searchParams.get('text')
  expect(message).toContain('2 × Berlin Modular Sofa')
  expect(message).toContain('3758')
  expect(message).toContain('10040')
  expect(message).toContain('White')
  fireEvent.click(screen.getByRole('link', { name: /Review enquiry/ }))
  const field = await screen.findByLabelText('Message')
  await waitFor(() => expect(field.value).toBe(message))
}, 15000)
