import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { terraceArc } from './terraceArc'

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve))
const box = (x, y) => () => ({ left: x - 10, top: y - 10, width: 20, height: 20 })
const copy = () => document.querySelector('.terrace-arc')
let button, heart, photo, motion, animate, drawImage, finish

beforeEach(() => {
  document.body.innerHTML = `<a class="terrace-nav"><svg></svg></a>
    <article class="rd-product-row"><img><button><svg></svg></button></article>`
  button = document.querySelector('button')
  heart = document.querySelector('.terrace-nav svg')
  photo = document.querySelector('img')
  heart.getBoundingClientRect = box(800, 40)
  button.firstChild.getBoundingClientRect = box(640, 450)
  photo.getBoundingClientRect = box(100, 450)
  Object.defineProperties(photo, { naturalWidth: { value: 800 }, naturalHeight: { value: 600 } })
  motion = Object.assign(new EventTarget(), { matches: true })
  vi.spyOn(window, 'matchMedia').mockReturnValue(motion)
  drawImage = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage })
  animate = vi.fn(() => ({ cancel: vi.fn(), finished: new Promise(resolve => { finish = resolve }) }))
  Element.prototype.animate = animate
  document.elementFromPoint = () => heart
})

afterEach(() => {
  window.dispatchEvent(new Event('pagehide'))
  document.body.replaceChildren()
  delete Element.prototype.animate
  delete document.elementFromPoint
  vi.restoreAllMocks()
})

it('sends the photo on a curve to the heart after its count shifts, without moving focus', async () => {
  button.focus()
  terraceArc(button, false)
  heart.getBoundingClientRect = box(792, 40)
  await nextFrame()
  expect(copy().getAttribute('aria-hidden')).toBe('true')
  expect(drawImage).toHaveBeenCalledWith(photo, 0, 0, 224, 168)
  const [frames] = animate.mock.calls[0]
  expect(frames[0].transform).toContain('translate(100px,450px)')
  expect(frames.at(-1).transform).toContain('translate(792px,40px)')
  const [, x, y] = frames[(frames.length - 1) / 2].transform.match(/translate\(([\d.]+)px,([\d.]+)px\)/)
  expect(Number(y)).toBeLessThan(450 - (Number(x) - 100) * 410 / 692)
  finish()
  await Promise.resolve()
  expect(copy()).toBeNull()
  expect(document.activeElement).toBe(button)
})

it('starts at the visible control when the photo centre has scrolled out of view', async () => {
  photo.getBoundingClientRect = box(300, -25)
  terraceArc(button, false)
  await nextFrame()
  expect(copy().tagName).toBe('CANVAS')
  const [frames] = animate.mock.calls[0]
  expect(frames[0].transform).toContain('translate(640px,450px)')
  expect(frames.at(-1).transform).toContain('translate(800px,40px)')
})

it('uses the swiped image from the visible mobile gallery', async () => {
  const strip = document.createElement('div')
  strip.className = 'rd-mobile-gallery-track'
  Object.defineProperty(strip, 'clientWidth', { value: 320 })
  strip.append(document.createElement('button'), document.createElement('button'))
  strip.lastChild.append(photo)
  document.body.append(strip)
  terraceArc(button, false, document.body, 1)
  await nextFrame()
  expect(drawImage.mock.calls[0][0]).toBe(photo)
})

it('keeps feedback on the control when the header is covered', async () => {
  document.elementFromPoint = () => null
  terraceArc(button, false)
  await nextFrame()
  expect(animate.mock.contexts[0]).toBe(button.firstChild)
  expect(copy()).toBeNull()
})

it('skips the flight for reduced motion and removals', async () => {
  motion.matches = false
  terraceArc(button, false)
  await nextFrame()
  motion.matches = true
  terraceArc(button, true)
  await nextFrame()
  expect(animate).not.toHaveBeenCalled()
})

it('cancels a save undone before the next paint', async () => {
  terraceArc(button, false)
  terraceArc(button, true)
  await nextFrame()
  expect(animate).not.toHaveBeenCalled()
})

it.each(['scroll', 'resize', 'popstate', 'pointerdown', 'click', 'change'])('cleans up on %s, even without a photo', async event => {
  photo.remove()
  terraceArc(button, false)
  await nextFrame()
  expect(copy().tagName).toBe('svg')
  const target = event === 'change' ? motion : window
  target.dispatchEvent(new Event(event))
  expect(copy()).toBeNull()
  expect(animate.mock.results[0].value.cancel).toHaveBeenCalledOnce()
})
