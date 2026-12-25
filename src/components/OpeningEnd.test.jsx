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
  vi.stubGlobal('performance', { getEntriesByType: () => [{ type: arrival }] })
  document.documentElement.className = ''
  localStorage.clear()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

it('takes the drawn screen away once the page is there with its photograph', async () => {
  document.body.innerHTML = '<div id="opening"></div><div id="root"></div>'
  let show
  const root = document.getElementById('root')
  await act(async () => { render(<><main><img alt="" fetchPriority="high" ref={photo => { if (photo) photo.decode = () => new Promise(resolve => { show = resolve }) }} /></main><OpeningEnd /></>, { container: root }) })
  expect(document.getElementById('opening')).toBeTruthy()
  await act(async () => show())
  expect(document.getElementById('opening')).toBeNull()
})

it('does not wait long for a photograph that does not arrive', async () => {
  vi.useFakeTimers()
  document.body.innerHTML = '<div id="opening"></div><div id="root"></div>'
  render(<><main><img alt="" fetchPriority="high" ref={photo => { if (photo) photo.decode = () => new Promise(() => {}) }} /></main><OpeningEnd /></>, { container: document.getElementById('root') })
  await vi.advanceTimersByTimeAsync(399)
  expect(document.getElementById('opening')).toBeTruthy()
  await vi.advanceTimersByTimeAsync(2)
  expect(document.getElementById('opening')).toBeNull()
})

it('shows the drawn screen only where the page opens as its file says', () => {
  expect(start('/pt/contact/')).toEqual([])
  expect(start('/en/product/athens/?utm_source=mail&fbclid=1')).toEqual([])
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
  expect(start('/en/products/')).toEqual(['notice-read'])
})
