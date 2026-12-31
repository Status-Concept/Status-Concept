import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { existsSync, statSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import ColourSwatches from '../colour-preview/ColourSwatches'
import { colourConfigurations } from '../colour-preview/variants'
import TableFinishes from '../components/TableFinishes'
import ProductFinishes from '../components/product/ProductFinishes'
import { collectionOriginals } from './collectionOriginals'
import { aluminium, ceramic, tableChoice } from './tableFinishes'

const weight = images => images.reduce((total, src) => {
  expect(existsSync('public' + src), src).toBe(true)
  return total + statSync('public' + src).size
}, 0)
const sources = container => [...container.querySelectorAll('img')].map(image => image.getAttribute('src'))
// What the densest screen downloads: the heaviest file each picture offers.
const heaviest = container => [...container.querySelectorAll('img')].map(image => [image.getAttribute('src'),
  ...(image.getAttribute('srcset') || '').split(', ').filter(Boolean).map(candidate => candidate.split(' ')[0])]
  .sort((a, b) => weight([b]) - weight([a]))[0])

it('shows every fabric choice with a piece of the weave, not with the whole photograph', () => {
  for (const model of colourConfigurations) {
    const { container, unmount } = render(<ColourSwatches model={model} selected={null} onChange={vi.fn()} pt />)
    const images = sources(container)
    expect(images).toHaveLength(model.colours.length)
    for (const image of images) expect(image).toMatch(/^\/materials\/detail\/(fabric|sunbrella)\/[^/]+-chip-1x\.webp$/)
    expect(weight(heaviest(container)), model.key).toBeLessThan(model.colours.length * 40_000)
    unmount()
  }
})

it('does the same where the fabrics are the ones of the photographs', () => {
  const products = collectionOriginals.filter(({ photosByFabric }) => photosByFabric)
  expect(products.length).toBeGreaterThan(0)
  for (const product of products) {
    const { container, unmount } = render(<MemoryRouter><ProductFinishes product={product} choice={{}} samplesPath="/materials" pt onChange={vi.fn()} /></MemoryRouter>)
    const images = sources(container)
    expect(images).toHaveLength(Object.keys(product.photosByFabric).length)
    for (const image of images) expect(image).toMatch(/^\/materials\/detail\/(fabric|sunbrella)\/[^/]+-chip-1x\.webp$/)
    expect(weight(heaviest(container)), product.id).toBeLessThan(images.length * 40_000)
    unmount()
  }
})

it('shows the nine table finishes with small copies', () => {
  expect([...aluminium, ...ceramic]).toHaveLength(9)
  const { container } = render(<TableFinishes choice={tableChoice('florida-dining', new URLSearchParams())} onChange={vi.fn()} pt />)
  const images = sources(container)
  expect(images).toHaveLength(9)
  expect(weight(heaviest(container))).toBeLessThan(60_000)
})
