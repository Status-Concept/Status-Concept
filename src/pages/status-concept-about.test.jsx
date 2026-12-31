import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'
import { SHOWROOMS } from '../data/showrooms'
import { homeShowroomPhotos } from '../data/showroomPhotos'
import { newTabNote } from '../utils/newTabNote'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it.each([
  ['pt', 'Como chegar', 'Combinar visita'],
  ['en', 'Get directions', 'Plan a visit'],
])('pairs each showroom photograph with its own address, phone, directions and visit in %s', async (lang, directions, visit) => {
  render(<MemoryRouter initialEntries={[`/${lang}/about/`]}><App /></MemoryRouter>)
  const section = within(await screen.findByRole('region', { name: 'Showrooms' }))
  for (const room of SHOWROOMS) {
    const listing = within(section.getByRole('article', { name: room.name }))
    const heading = listing.getByRole('heading', { level: 2, name: room.name })
    const photo = heading.parentElement.querySelector('img')
    expect(photo.getAttribute('src')).toBe(homeShowroomPhotos[room.key].src)
    expect(photo.srcset).toBe(homeShowroomPhotos[room.key].srcSet)
    expect(photo.alt).toBeTruthy()
    expect(heading.closest('article').querySelector('address').textContent).toBe(room.address)
    const route = listing.getByRole('link', { name: `${directions}: ${room.name} ${newTabNote(lang === 'pt')}` })
    expect(route.href).toBe(room.maps)
    expect(route.target).toBe('_blank')
    expect(route.textContent).not.toContain('↗')
    const booking = listing.getByRole('link', { name: `${visit}: ${room.name}` })
    expect(booking.getAttribute('href')).toBe(`/${lang}/contact/?visit=1&showroom=${room.key}`)
    expect(listing.getByRole('link', { name: room.phone }).getAttribute('href')).toBe('tel:' + room.phone.replaceAll(' ', ''))
  }
})

it.each(SHOWROOMS)('focuses and positions the $name panel when opened directly', async room => {
  const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
  render(<MemoryRouter initialEntries={[`/en/about/#${room.key}`]}><App /></MemoryRouter>)
  const panel = await screen.findByRole('article', { name: room.name })
  await waitFor(() => expect(document.activeElement).toBe(panel))
  const call = scroll.mock.contexts.indexOf(panel)
  expect(scroll.mock.calls[call]?.[0]).toMatchObject({ block: 'start' })
})

it('keeps focus on the correct showroom after following its link from Contact', async () => {
  render(<MemoryRouter initialEntries={['/pt/contact/']}><App /></MemoryRouter>)
  const contact = await screen.findByRole('main')
  fireEvent.click(contact.querySelector('a[href$="/about/#almancil"]'))
  const panel = await screen.findByRole('article', { name: 'Almancil' })
  await waitFor(() => expect(document.activeElement).toBe(panel))
})
