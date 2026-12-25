import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from '../App'

afterEach(cleanup)
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const slow = { timeout: 15000 }

// Every object has a "constructor", so a list looked up by what stands in the address finds one.
it.each([
  '/en/products/lounge?type=constructor', '/en/products/dining?type=constructor', '/en/products/lounge?collection=constructor',
  '/en/products/lounge?family=constructor', '/en/products/lounge?subcat=constructor', '/en/products/outdoor-kitchens?range=constructor',
  '/en/products/outdoor-kitchens?collection=constructor', '/en/products?q=constructor', '/en/products/lounge?sort=constructor&view=constructor',
  '/en/product/oxford-modular-sofa?fabric=constructor&tab=constructor', '/en/product/florida-dining?top=constructor&frame=constructor&size=constructor',
  '/en/product/sicily-modular-set?part=constructor', '/en/materials?fabric=constructor&product=constructor&type=constructor',
  '/en/contact?product=constructor&type=constructor&showroom=constructor&part=constructor', '/en/glatz?model=constructor',
])('shows the page for a hand-written address: %s', async path => {
  open(path)
  await waitFor(() => expect(document.querySelector('h1')).toBeTruthy(), slow)
  expect(screen.queryByText('This page could not be loaded.')).toBeNull()
  expect(document.querySelector('main, #main-content')).toBeTruthy()
}, 30000)

it.each(['/en/products/dining?type=zzz', '/en/products/dining?type=constructor'])('shows every dining piece for a type that does not exist: %s', async path => {
  open(path)
  await waitFor(() => expect(document.querySelectorAll('article').length).toBeGreaterThan(10), slow)
}, 30000)
