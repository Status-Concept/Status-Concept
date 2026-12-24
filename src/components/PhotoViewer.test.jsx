import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import ImageDialog from './ImageDialog'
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

it('closes only the photograph with Esc when it was opened from another window', () => {
  const closeSheet = vi.fn(), closePhoto = vi.fn()
  render(<ImageDialog label="Sheet" onClose={closeSheet}>
    <PhotoViewer label="Photo" index={0} count={1} onSelect={() => {}} onClose={closePhoto}><img alt="Chair" src="/chair.webp" /></PhotoViewer>
  </ImageDialog>)
  // The browser sends this to the window on top; React passes it on to the other one.
  const escape = name => fireEvent(screen.getByRole('dialog', { name }), new Event('cancel', { cancelable: true }))
  escape('Photo')
  expect([closePhoto.mock.calls.length, closeSheet.mock.calls.length]).toEqual([1, 0])
  escape('Sheet')
  expect(closeSheet).toHaveBeenCalledTimes(1)
})

it('zooms with controls and keys, resets when browsing and keeps the selected photo', () => {
  const change = vi.fn()
  const view = index => <PhotoViewer label="Berlin" index={index} count={2} onSelect={change} onClose={() => {}}>
    <img alt="Chair" src="/chair.webp" />
  </PhotoViewer>
  const {rerender} = render(view(0))
  const dialog = screen.getByRole('dialog')
  const scale = () => screen.getByLabelText(/^Reset zoom/).textContent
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
  fireEvent.keyDown(dialog, {key:'0'})
  fireEvent.keyDown(dialog, {key:'ArrowRight'})
  expect(change).toHaveBeenCalledWith(1)
  rerender(view(1))
  expect(scale()).toBe('100%')
  expect(screen.getByRole('img').getAttribute('src')).toBe('/chair.webp')
})

it('moves the enlarged photo with the arrows and only then', () => {
  const change = vi.fn()
  render(<PhotoViewer label="Berlin" index={0} count={2} onSelect={change} onClose={() => {}}><img alt="Chair" src="/chair.webp" /></PhotoViewer>)
  const dialog = screen.getByRole('dialog')
  const panel = document.querySelector('.viewer-photo')
  Object.defineProperties(panel, { clientWidth: { value: 800 }, clientHeight: { value: 600 } })
  // The numbers alone: a browser may write translate(60px, 0px) as translate(60px).
  const place = () => {
    const [x, y = 0] = document.querySelector('.viewer-plane').style.transform.match(/translate\(([^)]*)\)/)[1].split(',').map(parseFloat)
    return [x, y]
  }
  const press = (key, times = 1) => { for (let i = 0; i < times; i++) fireEvent.keyDown(dialog, { key }) }
  press('ArrowLeft')
  expect(change).toHaveBeenCalledTimes(1)
  press('+')
  press('ArrowRight')
  expect(place()).toEqual([-60, 0])
  press('ArrowDown')
  expect(place()).toEqual([-60, -60])
  press('ArrowLeft', 2)
  press('ArrowUp', 2)
  expect(place()).toEqual([60, 60])
  // At 150% the photo is 400 px wider than its frame: it stops at the edge.
  press('ArrowRight', 10)
  expect(place()).toEqual([-200, 60])
  expect(change).toHaveBeenCalledTimes(1)
  press('0')
  press('ArrowRight')
  expect(change).toHaveBeenCalledTimes(2)
})
