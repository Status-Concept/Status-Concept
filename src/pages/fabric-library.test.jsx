import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { StrictMode } from 'react'
import App from '../App'
import { finishLibrary } from '../data/fabrics'

const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close')
beforeAll(() => Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  configurable: true, value() { this.setAttribute('open', '') },
}))
beforeAll(() => Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  configurable: true, value() { this.removeAttribute('open') },
}))
afterAll(() => {
  if (originalShowModal) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal)
  else delete HTMLDialogElement.prototype.showModal
  if (originalClose) Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose)
  else delete HTMLDialogElement.prototype.close
})

afterEach(cleanup)
const openLibrary = (lang = 'en') => render(<StrictMode><MemoryRouter initialEntries={[`/${lang}/fabric-library`]}><App /></MemoryRouter></StrictMode>)

it('lists only the requested fabrics and searches without unrelated supplier samples', async () => {
  openLibrary()
  expect(await screen.findByRole('heading', { name: 'Fabric & finish library', exact: true }, { timeout: 15000 })).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(finishLibrary.fabric.length)
  expect(screen.queryByText('LUNGO 003')).toBeNull()
  fireEvent.change(screen.getByLabelText('Search finishes'), { target: { value: 'lungo' } })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  fireEvent.change(screen.getByLabelText('Search finishes'), { target: { value: 'LUZ' } })
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getAllByRole('article')).toHaveLength(finishLibrary.fabric.length)
})

it('opens a named sample with its source and a prefilled enquiry', async () => {
  openLibrary()
  const trigger = await screen.findByRole('button', { name: 'View Lungo 002' })
  trigger.focus()
  fireEvent.click(trigger)
  const dialog = screen.getByRole('dialog', { name: 'Lungo 002' })
  expect(dialog.querySelector('img').getAttribute('src')).toBe('/materials/fabric/lungo-002.webp')
  fireEvent.click(within(dialog).getByText(/^Compatible pieces/))
  expect(within(dialog).getByRole('link', { name: 'Sicily Modular Set' }).getAttribute('href')).toBe('/en/product/sicily-modular-set/?fabric=002')
  expect(screen.getByRole('link', { name: 'Ask about this finish' }).getAttribute('href'))
    .toBe('/en/contact/?bespoke=1&intent=finish&interest=Outdoor+Furniture&fabric=Lungo+002')
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

it('provides a Portuguese library without changing fabric codes', async () => {
  openLibrary('pt')
  expect(await screen.findByRole('heading', { name: 'Biblioteca de tecidos e acabamentos', exact: true })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Ver Lungo 002' })).toBeTruthy()
})

it('separates Able rope from the confirmed Divano aluminium finish names', async () => {
  openLibrary()
  await screen.findByRole('heading', { name: 'Fabric & finish library', exact: true })
  fireEvent.click(screen.getByRole('button', {name: 'Rope'}))
  expect(screen.getAllByRole('article')).toHaveLength(finishLibrary.rope.length)
  expect(screen.getByRole('heading', { name: 'Biscuit', exact: true })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Carbon Grey', exact: true })).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Lead Chine', exact: true })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'View Biscuit' }))
  expect(screen.getByRole('dialog').querySelector('img').getAttribute('src')).toBe('/materials/rope/biscuit-rope-sample.webp')
  expect(within(screen.getByRole('dialog')).getByText('Digital study made from a photograph of the showroom sample: check the colour against the physical rope.')).toBeTruthy()
  expect(within(screen.getByRole('dialog')).getByText('Ask the showroom for the reference of this rope.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  for (const name of ['Ivory White', 'Cookie', 'Light Grey', 'Sooty']) expect(screen.getByRole('heading', { name, exact: true })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'View Ivory White' }))
  const rope = screen.getByRole('dialog')
  expect([...rope.querySelectorAll('.rope-size-photos img')].map(img => img.getAttribute('src'))).toEqual(['/materials/rope/ivory-white-rope-10mm.webp', '/materials/rope/ivory-white-rope-30mm.webp'])
  expect(within(rope).getByText('Available in 10 mm and 30 mm rope. The swatches are digital colour studies: check the physical rope sample.')).toBeTruthy()
  expect(within(rope).queryByText('Ask the showroom for the reference of this rope.')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  fireEvent.click(screen.getByRole('button', { name: 'View Light Grey' }))
  expect(within(screen.getByRole('dialog')).getByText('Available in 6 mm, 10 mm and 30 mm rope. The swatches are digital colour studies: check the physical rope sample.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  fireEvent.click(screen.getByRole('button', { name: 'View Orange Sunset' }))
  expect(within(screen.getByRole('dialog')).getByText('Olefin · 6 mm')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  fireEvent.click(screen.getByRole('button', {name: 'Aluminium'}))
  expect(screen.getAllByRole('article')).toHaveLength(finishLibrary.base.length)
  for (const name of ['White', 'Charcoal', 'Permateak', 'Beige']) expect(screen.getByRole('heading', { name, exact: true })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'View Permateak' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByRole('img', {name:'Tray Side Table · Permateak'}).getAttribute('src')).toContain('side-table-tray-5.webp')
  expect(dialog.getByRole('link', {name:'View the Tray Side Table'}).getAttribute('href')).toBe('/en/product/side-table-tray/?frame=Permateak')
  expect(dialog.getByText('This is a product photograph. Check the colour against a physical sample.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Ask about this finish' }).getAttribute('href')).toContain('base=Permateak')
  fireEvent.click(screen.getByRole('button', { name: 'Close sample' }))
  fireEvent.click(screen.getByRole('button', { name: 'View Beige' }))
  const beige = within(screen.getByRole('dialog'))
  expect(beige.getByRole('img', {name:'Tray Side Table · Beige'}).getAttribute('src')).toBe('/product-images/studio/study-side-table-tray-beige-1-v2.webp')
  expect(beige.getByText(/^Colour study: the photographs of the white table/)).toBeTruthy()
  expect(beige.queryByText('This is a product photograph. Check the colour against a physical sample.')).toBeNull()
  expect(beige.getByText('Shown on the Tray side table and the Duna set. The showroom confirms it for other models.')).toBeTruthy()
  expect(beige.queryByText('Available on all Divano models.')).toBeNull()
  expect(beige.getByRole('link', {name:'View the Tray Side Table'}).getAttribute('href')).toBe('/en/product/side-table-tray/?frame=Beige')
})

it('lists the ceramic tops, links each to the tables and keeps its code in the palette', async () => {
  openLibrary()
  fireEvent.click(await screen.findByRole('button', { name: 'Ceramic tops' }))
  expect(screen.getAllByRole('article')).toHaveLength(finishLibrary.top.length)
  for (const name of ['Snow Mountain', 'Armani Grey', 'Australia Sandstone', 'Beige Cement']) expect(screen.getByRole('heading', { name, exact: true })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'View Armani Grey' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByRole('img', { name: 'Armani Grey', exact: true }).getAttribute('src')).toBe('/materials/table/armani-grey.webp')
  expect(dialog.getByRole('link', { name: 'View on the Lisbon table' }).getAttribute('href')).toBe('/en/product/lisbon-dining-table/?top=armani-grey')
  expect(dialog.getByRole('link', { name: 'View on the Florida table' }).getAttribute('href')).toBe('/en/product/florida-dining/?top=armani-grey')
  fireEvent.click(dialog.getByRole('button', { name: 'Select · Armani Grey' }))
  expect(within(document.getElementById('selection')).getByText('Armani Grey')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Request a proposal' }).getAttribute('href')).toContain('top=armani-grey')
  fireEvent.click(screen.getByRole('button', { name: 'Start over' }))
})

it.each([
  ['3758', 'Sooty', 'Solids', 'sooty-3758'],
  ['3756', 'Lead Chine', 'Solids', 'lead-chine-3756'],
  ['J349', 'Savane Whisper', 'Savane', 'savane-whisper-j349'],
  ['10040', 'Nature Grey', 'Natté', 'nature-grey-10040'],
])('finds the confirmed Sunbrella fabric %s by code', async (code, name, range, image) => {
  openLibrary()
  await screen.findByRole('heading', { name: 'Fabric & finish library', exact: true })
  fireEvent.change(screen.getByLabelText('Search finishes'), { target: { value: code } })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: `View ${name.replace('Lead Chine', 'Lead Chiné')}` }))
  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByText(`${range} · ${code}`)).toBeTruthy()
  expect(within(dialog).getByRole('img', { name: name.replace('Lead Chine', 'Lead Chiné'), exact: true }).getAttribute('src')).toBe(`/materials/sunbrella/${image}.webp`)
  expect(dialog.querySelector('a[href^="http"]')).toBeNull()
  expect(dialog.textContent).not.toMatch(/grade|supplier|still to be confirmed/i)
})

it('compares two different fabric photographs and remembers the chosen sample', async () => {
  openLibrary()
  fireEvent.click(await screen.findByRole('button', { name: 'Compare fabrics' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getAllByRole('img')).toHaveLength(2)
  fireEvent.change(dialog.getByLabelText('Fabric 2'), { target: { value: 'Nature Grey' } })
  expect(dialog.getByRole('img', { name:'Nature Grey' }).getAttribute('src')).toContain('10040')
  expect(within(dialog.getByLabelText('Fabric 1')).queryByText('Nature Grey')).toBeNull()
  fireEvent.click(dialog.getAllByRole('button',{name:'Select'})[1])
  expect(screen.queryByRole('dialog')).toBeNull()
  cleanup()
  openLibrary()
  expect((await screen.findByRole('link', {name:'Request a proposal'})).getAttribute('href')).toContain('fabric=Nature+Grey')
  fireEvent.click(screen.getByRole('button',{name:'Start over'}))
})

it('links a confirmed frame back to its exact gallery and drafts a showroom sample visit', async () => {
  render(<MemoryRouter initialEntries={['/en/fabric-library?piece=side-table-tray&frame=Charcoal']}><App /></MemoryRouter>)
  await screen.findByRole('heading', {name:'Your palette'})
  const plan = within(document.getElementById('selection'))
  expect(plan.getByRole('link', {name:/View on piece/}).getAttribute('href')).toBe('/en/product/side-table-tray/?frame=Charcoal')
  fireEvent.click(screen.getByRole('button', {name:'Select White'}))
  expect(plan.getByRole('link', {name:/View on piece/}).getAttribute('href')).toBe('/en/product/side-table-tray/?frame=White')
  fireEvent.click(plan.getByText('Request showroom samples'))
  fireEvent.click(plan.getByRole('link', {name:'Almancil'}))
  const draft = await screen.findByDisplayValue(/physical samples at the Almancil showroom/)
  expect(draft.value).toMatch(/White$/m)
  expect(draft.value).not.toContain('Divano')
  expect(draft.value).not.toContain('Charcoal')
  localStorage.removeItem('statvs-material-plan-v1')
})

it('opens on the beige frame chosen for the Duna set and links back to it', async () => {
  render(<MemoryRouter initialEntries={['/en/fabric-library?piece=duna&frame=Beige']}><App /></MemoryRouter>)
  await screen.findByRole('heading', {name:'Your palette'})
  const photo = within(document.getElementById('selection')).getByRole('link', {name:/View on piece/})
  expect(photo.getAttribute('href')).toBe('/en/product/duna/?frame=Beige')
  expect(photo.querySelector('img').getAttribute('src')).toBe('/product-images/studio/study-duna-beige.webp')
  expect(screen.getByRole('button', {name:'Aluminium'}).getAttribute('aria-pressed')).toBe('true')
  localStorage.removeItem('statvs-material-plan-v1')
})
