import { act, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import OpeningEnd from './OpeningEnd'

const script = readFileSync('public/opening.js', 'utf8')
const start = address => {
  window.history.replaceState(null, '', address)
  new Function(script)()
  return [...document.documentElement.classList]
}
let arrival
beforeEach(() => {
  arrival = 'navigate'
  vi.stubGlobal('performance', { now: () => Date.now(), getEntriesByType: () => [{ type: arrival }] })
  document.documentElement.className = ''
  localStorage.clear()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

// The drawn screen, with its photograph already there or still on its way.
const drawScreen = complete => {
  document.body.innerHTML = '<div id="opening"><header><img alt="" fetchpriority="high"></header><main><img alt="" fetchpriority="high"></main></div><div id="root"></div>'
  const [logo, photo] = document.querySelectorAll('#opening img')
  Object.defineProperty(logo, 'complete', { value: true })
  Object.defineProperty(photo, 'complete', { value: complete })
}

it('takes the drawn screen away once the page is there with its photograph', async () => {
  drawScreen(true)
  let show
  const root = document.getElementById('root')
  await act(async () => { render(<><main><img alt="" fetchPriority="high" ref={photo => { if (photo) photo.decode = () => new Promise(resolve => { show = resolve }) }} /></main><OpeningEnd /></>, { container: root }) })
  expect(document.getElementById('opening')).toBeTruthy()
  await act(async () => show())
  expect(document.getElementById('opening')).toBeNull()
})

it('does not wait long for a photograph that does not arrive', async () => {
  vi.useFakeTimers()
  drawScreen(true)
  render(<><main><img alt="" fetchPriority="high" ref={photo => { if (photo) photo.decode = () => new Promise(() => {}) }} /></main><OpeningEnd /></>, { container: document.getElementById('root') })
  await vi.advanceTimersByTimeAsync(399)
  expect(document.getElementById('opening')).toBeTruthy()
  await vi.advanceTimersByTimeAsync(2)
  expect(document.getElementById('opening')).toBeNull()
})

it('hands over at once when the drawn photograph has not arrived, or there is none', () => {
  const page = () => render(<><main><img alt="" fetchPriority="high" ref={photo => { if (photo) photo.decode = () => new Promise(() => {}) }} /></main><OpeningEnd /></>, { container: document.getElementById('root') })
  drawScreen(false)
  page()
  expect(document.getElementById('opening')).toBeNull()
  drawScreen(false)
  document.querySelector('#opening main').remove()
  page()
  expect(document.getElementById('opening')).toBeNull()
})

it('reloads once when the file that starts the site does not arrive, and then says so', () => {
  const page = { pathname: '/pt/contact/', search: '', hash: '', reload: vi.fn() }
  document.body.innerHTML = '<div id="opening"></div><div id="root"></div><script type="module"></script>'
  // Only this copy of the script, with an address that counts its reloads.
  const listen = vi.spyOn(window, 'addEventListener').mockImplementation(() => {})
  new Function('window', script)({ location: page, addEventListener: listen })
  const failed = listen.mock.calls.find(([name]) => name === 'error')[1]
  listen.mockRestore()
  sessionStorage.clear()
  failed({ target: document.querySelector('script') })
  expect(page.reload).toHaveBeenCalledTimes(1)
  expect(document.querySelector('[role="alert"]')).toBeNull()
  failed({ target: document.querySelector('script') })
  expect(page.reload).toHaveBeenCalledTimes(1)
  expect(document.querySelector('[role="alert"]').textContent).toBe('Não foi possível carregar esta página')
  expect(document.documentElement.classList.contains('no-opening')).toBe(true)
  document.querySelector('#root button').click()
  expect(page.reload).toHaveBeenCalledTimes(2)
  // An error of the page itself, or a picture that is missing, is another matter.
  document.getElementById('root').innerHTML = ''
  failed({ target: window })
  failed({ target: document.createElement('img') })
  expect(document.querySelector('[role="alert"]')).toBeNull()
})

it('says so when the file that starts the site never answers, and leaves alone a site that did start', () => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', () => {})
  const open = site => {
    document.documentElement.className = ''
    start('/en/contact/')
    document.body.innerHTML = `<div id="opening"></div><div id="root">${site}</div>`
    vi.advanceTimersByTime(29000)
    expect(document.documentElement.className).toBe('with-opening')
    vi.advanceTimersByTime(2000)
  }
  open('')
  expect(document.querySelector('[role="alert"]').textContent).toBe('This page could not be loaded')
  open('<header>Menu</header>')
  expect(document.getElementById('root').textContent).toBe('Menu')
  expect(document.documentElement.classList.contains('no-opening')).toBe(true)
  vi.useRealTimers()
})

it('keeps the room of the notice once its styles are there, and none when it was already read', () => {
  const frames = []
  vi.stubGlobal('requestAnimationFrame', next => { frames.push(next) })
  const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(79)
  const room = () => document.documentElement.style.getPropertyValue('--notice')
  start('/en/')
  document.body.innerHTML = '<div id="opening"><div class="cookie-banner"></div></div>'
  expect(room()).toBe('')
  frames.forEach(next => next())
  expect(room()).toBe('79px')
  document.documentElement.style.removeProperty('--notice')
  document.documentElement.className = ''
  frames.length = 0
  localStorage.setItem('cookie_consent', 'acknowledged')
  start('/en/')
  frames.forEach(next => next())
  expect(room()).toBe('')
  height.mockRestore()
})

it('opens the row of categories on the one of the page, once all of it is there', () => {
  let frame
  vi.stubGlobal('requestAnimationFrame', next => { frame = next })
  const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')
  start('/en/products/outdoor-kitchens/')
  document.body.innerHTML = '<div id="opening"><nav></nav></div>'
  frame()
  document.body.innerHTML = '<div id="opening"><nav><a href="/a">Lounge</a><a href="/b" aria-current="page">Outdoor kitchens</a></nav></div><div id="root"></div>'
  const row = document.querySelector('nav')
  Object.defineProperties(row, { scrollWidth: { value: 900 }, clientWidth: { value: 300 }, scrollLeft: { value: 0, writable: true } })
  row.getBoundingClientRect = () => ({ left: 0, right: 300, width: 300 })
  row.lastElementChild.getBoundingClientRect = () => ({ left: 500, right: 600, width: 100 })
  frame()
  expect(row.scrollLeft).toBe(400)
  state.mockRestore()
})

it('shows the drawn screen only where the page opens as its file says', () => {
  expect(start('/pt/contact/')).toEqual(['with-opening'])
  expect(start('/en/product/athens/?utm_source=mail&fbclid=1')).toEqual(['with-opening'])
  document.documentElement.className = ''
  expect(start('/en/product/athens/?finish=sooty')).toEqual(['no-opening'])
  document.documentElement.className = ''
  expect(start('/en/fabric-library/#palette')).toEqual(['no-opening'])
})

it('leaves the drawn screen out when the visitor comes back to a place on the page', () => {
  for (arrival of ['reload', 'back_forward']) {
    document.documentElement.className = ''
    expect(start('/en/')).toEqual(['no-opening'])
  }
})

it('follows the language and the notice this browser remembers', () => {
  localStorage.setItem('statvs-language', 'pt')
  localStorage.setItem('cookie_consent', 'acknowledged')
  expect(start('/products/')).toEqual(['no-opening', 'notice-read'])
  document.documentElement.className = ''
  expect(start('/en/products/')).toEqual(['with-opening', 'notice-read'])
})
