import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import FrameOptions from '../components/product/FrameOptions'
import StreetAddress from '../components/StreetAddress'

vi.mock('../lib/supabase', () => ({ isSupabaseConfigured: false, getSupabase: async () => null }))

afterEach(cleanup)
const slow = { timeout: 20000 }
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const press = async button => { button.focus(); await act(async () => { fireEvent.click(button) }) }

describe('a button that goes away hands the keyboard on', () => {
  it.each([['/en/contact', 'PT', /Idioma|Language/], ['/en/product/lisbon-dining-armchair/', 'PT', /Idioma|Language/]])('changing language on %s', async (path, lang) => {
    open(path)
    await screen.findByRole('heading', { level: 1 }, slow)
    const trigger = () => document.querySelector('header [aria-controls][aria-expanded], header [aria-haspopup]')
    const languageButton = [...document.querySelectorAll('header button')].find(button => /^EN/.test(button.textContent.trim()))
    expect(languageButton, String(trigger())).toBeTruthy()
    await press(languageButton)
    await press([...document.querySelectorAll('header button')].find(button => button !== languageButton && /Portugu|^PT/.test(button.textContent.trim())))
    await waitFor(() => expect(document.activeElement.tagName + document.activeElement.textContent.trim().slice(0, 2)).toBe('BUTTON' + lang), slow)
    expect(document.activeElement.isConnected).toBe(true)
  })

  it('clearing the frame', () => {
    const change = vi.fn()
    render(<FrameOptions names={['White', 'Charcoal']} selected="Charcoal" onChange={change} />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(change).toHaveBeenCalledWith('')
    expect(document.activeElement.textContent).toContain('White')
  })

  it('clearing the search of the materials, which also says how many are left', async () => {
    open('/en/fabric-library')
    const search = await screen.findByRole('searchbox', { name: 'Search finishes' }, slow)
    const line = document.querySelector('.finish-count')
    expect(line.getAttribute('role')).toBe('status')
    const all = line.textContent
    expect(all).toMatch(/^\d+ finishes$/)
    fireEvent.change(search, { target: { value: 'zzzz' } })
    expect(document.querySelector('.finish-count')).toBe(line)
    expect(line.textContent).toMatch(/^No finishes found/)
    await press(within(document.querySelector('.fabric-library-tools')).getByRole('button', { name: /clear/i }))
    expect(document.activeElement).toBe(search)
    expect(line.textContent).toBe(all)
  })
})

it('has the photograph of a product before its thumbnails', async () => {
  open('/en/product/lisbon-dining-armchair/')
  await screen.findByRole('heading', { level: 1 }, slow)
  const main = document.querySelector('.rd-main-photo')
  expect(main.compareDocumentPosition(document.querySelector('.rd-thumbs')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

it.each([['en', '(opens in a new tab)', 'Complaints book'], ['pt', '(abre noutro separador)', 'Livro de Reclamações']])('says which links open a new tab, and only those have the diagonal arrow (%s)', async (lang, note, book) => {
  open(`/${lang}/contact`)
  await screen.findByRole('heading', { level: 1 }, slow)
  expect(screen.getByRole('link', { name: `${book} ${note}` }).target).toBe('_blank')
  const links = [...document.querySelectorAll('a')]
  const quiet = links.filter(link => link.target === '_blank' && !(link.getAttribute('aria-label') || link.textContent).includes(note))
  expect(quiet.map(link => link.outerHTML.slice(0, 160))).toEqual([])
  expect(links.filter(link => link.target !== '_blank' && link.textContent.includes('↗')).map(link => link.textContent)).toEqual([])
})

it('has the telephone and WhatsApp in the menu of the phone', async () => {
  open('/pt/contact')
  await screen.findByRole('heading', { level: 1 }, slow)
  await press(document.querySelector('.nav-burger'))
  const menu = await screen.findByRole('dialog', { name: 'Menu de navegação' })
  expect(within(menu).getByRole('link', { name: 'Telefone +351 289 030 179' }).getAttribute('href')).toBe('tel:+351289030179')
  expect(within(menu).getByRole('link', { name: /^WhatsApp \+351 937 573 600/ }).href).toContain('wa.me/351937573600')
})

it('goes back to the products with a link', async () => {
  open('/en/products?q=berlin')
  expect((await screen.findByText((_, element) => element.matches('main a.rd-back-to-cats'), {}, slow)).getAttribute('href')).toMatch(/^\/en\/products\/?$/)
})

it('keeps a postal code in one piece', () => {
  const { container } = render(<StreetAddress>Avenida 5 de Outubro 298, 8135-103 Almancil</StreetAddress>)
  expect(container.textContent).toBe('Avenida 5 de Outubro 298, 8135-103 Almancil')
  expect(container.querySelector('span').textContent).toBe('8135-103')
  expect(container.querySelector('span').style.whiteSpace).toBe('nowrap')
})
