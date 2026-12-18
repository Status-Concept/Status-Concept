import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import PhotoViewer from './PhotoViewer'

const prototype = HTMLDialogElement.prototype
const methods = Object.getOwnPropertyDescriptors(prototype)
beforeEach(() => {
  prototype.showModal = function () { this.open = true }
  prototype.close = function () { this.open = false }
})
afterEach(() => {
  cleanup()
  for (const key of ['showModal', 'close']) {
    if (methods[key]) Object.defineProperty(prototype, key, methods[key])
    else delete prototype[key]
  }
})

it('zooms with controls and keys, resets when browsing and keeps the selected photo', () => {
  const change = vi.fn()
  const view = index => <PhotoViewer label="Berlin" index={index} count={2} onSelect={change} onClose={() => {}}>
    <img alt="Chair" src="/chair.webp" />
  </PhotoViewer>
  const {rerender} = render(view(0))
  const dialog = screen.getByRole('dialog')
  const scale = () => screen.getByLabelText('Reset zoom').textContent
  fireEvent.click(screen.getByLabelText('Zoom in'))
  expect(scale()).toBe('150%')
  fireEvent.keyDown(dialog, {key:'+'})
  expect(scale()).toBe('225%')
  fireEvent.click(screen.getByLabelText('Zoom out'))
  expect(scale()).toBe('150%')
  fireEvent.keyDown(dialog, {key:'0'})
  expect(scale()).toBe('100%')
  fireEvent.wheel(screen.getByRole('img'), {deltaY:-100})
  expect(scale()).not.toBe('100%')
  fireEvent.keyDown(dialog, {key:'ArrowRight'})
  expect(change).toHaveBeenCalledWith(1)
  rerender(view(1))
  expect(scale()).toBe('100%')
  expect(screen.getByRole('img').getAttribute('src')).toBe('/chair.webp')
})
