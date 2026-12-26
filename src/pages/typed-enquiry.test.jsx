import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import App from '../App'
import { enquiryPath } from '../utils/enquiryPath'

// What was written in the form is still there after a look at another page, and is gone with the visit.
const start = path => {
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return async to => {
    await act(() => router.navigate(to))
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe(to))
  }
}
const field = async name => {
  await screen.findAllByRole('textbox')
  return waitFor(() => { const box = document.querySelector(`form [name="${name}"]`); expect(box).toBeTruthy(); return box })
}
const type = async (name, value) => fireEvent.change(await field(name), { target: { value } })
const bali = '/en/contact/?product=Bali&enquiry=1'
const reno = '/en/contact/?product=Reno&enquiry=1'

afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear() })

it('keeps what the visitor wrote after a visit to another page, and stores nothing', async () => {
  const go = start('/en/contact/')
  await type('name', 'Ana')
  await type('message', 'A terrace of 20 m2')
  await go('/en/about/')
  await go('/en/contact/')
  expect((await field('name')).value).toBe('Ana')
  expect((await field('message')).value).toBe('A terrace of 20 m2')
  expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain('Ana')
})

it('changes only its own lines when the request is about another piece', async () => {
  const go = start(bali)
  await waitFor(async () => expect((await field('message')).value).toContain('Bali'))
  await type('message', (await field('message')).value + '\n\nFor June.')
  await go('/en/about/')
  await go(reno)
  await waitFor(async () => expect((await field('message')).value).toContain('Reno'))
  expect((await field('message')).value).toMatch(/For June\.$/)
  expect((await field('message')).value).not.toContain('Bali')
})

it('names the new piece above a message of the visitor alone, once', async () => {
  const go = start('/en/contact/')
  await type('message', 'We open in June.')
  for (let turn = 0; turn < 2; turn += 1) {
    await go('/en/about/')
    await go(bali)
    await waitFor(async () => expect((await field('message')).value).toContain('Bali'))
  }
  const { value } = await field('message')
  expect(value).toMatch(/^I'd like a proposal for: [^]*\n\nWe open in June\.$/)
  expect(value.match(/proposal for/g)).toHaveLength(1)
})

it('leaves alone a message rewritten for the same request, and an untouched one follows the request', async () => {
  const go = start(bali)
  await type('message', 'Only the price, please.')
  await go('/en/about/')
  await go(bali)
  expect((await field('message')).value).toBe('Only the price, please.')
  await type('message', '')
  await go('/en/about/')
  await go(reno)
  await waitFor(async () => expect((await field('message')).value).toContain('Reno'))
  await go('/en/about/')
  await go('/en/contact/')
  expect((await field('message')).value).toBe('')
})

it('goes to the showroom of the link again, and stays where it is with the other language', async () => {
  const seen = []
  Element.prototype.scrollIntoView = function () { seen.push(this.id) }
  const go = start('/en/contact/?showroom=almancil')
  await field('name')
  await waitFor(() => expect(seen).toEqual(['visit-heading']))
  await go('/pt/contact/?showroom=almancil')
  await screen.findAllByText(/Showrooms|Visit/)
  expect(seen).toEqual(['visit-heading'])
  await go('/pt/contact/?showroom=almancil')
  await waitFor(() => expect(seen).toEqual(['visit-heading', 'visit-heading']))
  delete Element.prototype.scrollIntoView
})

const translated = enquiryPath({ name: ['Bali Sun Lounger', 'Espreguiçadeira Bali'], category: 'sunlounger' }).replace(/^\/contact\/?/, '/en/contact/')

it('keeps a proposal that was edited as it is when the language changes', async () => {
  const go = start(translated)
  await waitFor(async () => expect((await field('message')).value).toContain('Bali'))
  const edited = (await field('message')).value.replace("I'd like", 'We would like')
  expect(edited).toContain('We would like')
  await type('message', edited)
  for (const language of ['pt', 'en']) {
    await go(translated.replace('/en/', `/${language}/`))
    await waitFor(() => expect(document.documentElement.lang.slice(0, 2)).toBe(language))
    expect((await field('message')).value).toBe(edited)
  }
})
