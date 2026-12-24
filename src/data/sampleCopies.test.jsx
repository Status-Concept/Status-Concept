import { render } from '@testing-library/react'
import { existsSync, statSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import ColourSwatches from '../colour-preview/ColourSwatches'
import { colourConfigurations } from '../colour-preview/variants'
import TableFinishes from '../components/TableFinishes'
import { aluminium, ceramic, tableChoice } from './tableFinishes'

const weight = images => images.reduce((total, src) => {
  expect(existsSync('public' + src), src).toBe(true)
  return total + statSync('public' + src).size
}, 0)
const sources = container => [...container.querySelectorAll('img')].map(image => image.getAttribute('src'))

it('shows every fabric choice with a piece of the weave, not with the whole photograph', () => {
  for (const model of colourConfigurations) {
    const { container, unmount } = render(<ColourSwatches model={model} selected={null} onChange={vi.fn()} pt />)
    const images = sources(container)
    expect(images).toHaveLength(model.colours.length)
    for (const image of images) expect(image).toMatch(/-chip\.webp$/)
    expect(weight(images), model.key).toBeLessThan(80_000)
    unmount()
  }
})

it('shows the nine table finishes with small copies', () => {
  expect([...aluminium, ...ceramic]).toHaveLength(9)
  const { container } = render(<TableFinishes choice={tableChoice('florida-dining', new URLSearchParams())} onChange={vi.fn()} pt />)
  const images = sources(container)
  expect(images).toHaveLength(9)
  expect(weight(images)).toBeLessThan(40_000)
})
