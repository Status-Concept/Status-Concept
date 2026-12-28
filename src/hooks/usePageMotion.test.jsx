import { useRef } from 'react'
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { usePageMotion } from './usePageMotion'

function Page({ extra = false, view = 'lounge', plain = false }) {
  const ref = useRef(null)
  usePageMotion(ref, view)
  return <main ref={ref}>
    <h1 data-reveal={plain ? undefined : ''}>Lounge</h1>
    {extra && <section><p data-reveal="photo"><img alt="" /><button>New set</button></p></section>}
  </main>
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  delete Element.prototype.animate
})

it('enters each visible piece once, observes additions and removes pending effects on reduced motion', async () => {
  const motion = new EventTarget()
  vi.stubGlobal('matchMedia', () => motion)
  const watched = new Set()
  let notify
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { notify = callback }
    observe(target) { watched.add(target) }
    unobserve(target) { watched.delete(target) }
    disconnect() { watched.clear() }
  })
  const cancel = vi.fn()
  Element.prototype.animate = vi.fn(() => ({ cancel }))
  const { container, rerender } = render(<Page />)
  const heading = container.querySelector('h1')
  expect(heading.dataset.revealState).toBe('waiting')
  notify([{ target: heading, isIntersecting: true }])
  expect(heading.dataset.revealState).toBe('enter')
  expect(watched.size).toBe(0)
  rerender(<Page extra />)
  await waitFor(() => expect(watched.has(container.querySelector('p'))).toBe(true))
  const group = container.querySelector('p')
  const photo = group.querySelector('img')
  Object.defineProperty(photo, 'complete', { value: false })
  notify([{ target: group, isIntersecting: true }])
  expect(group.dataset.revealState).toBe('loading')
  fireEvent.load(photo)
  expect(group.dataset.revealState).toBe('enter')
  const button = group.querySelector('button')
  button.focus()
  button.blur()
  expect(group.hasAttribute('data-reveal-state')).toBe(false)
  rerender(<Page />)
  await waitFor(() => expect(watched.size).toBe(0))
  expect(Element.prototype.animate).not.toHaveBeenCalled()
  rerender(<Page view="sofa" />)
  expect(Element.prototype.animate).not.toHaveBeenCalled()
  act(() => {
    motion.matches = true
    motion.dispatchEvent(new Event('change'))
  })
  expect(watched.size).toBe(0)
  expect(heading.hasAttribute('data-reveal-state')).toBe(false)
  expect(cancel).not.toHaveBeenCalled()
})

it('uses a single short entrance on a page without individual reveals', () => {
  const cancel = vi.fn()
  Element.prototype.animate = vi.fn(() => ({ cancel }))
  const { unmount } = render(<Page plain />)
  expect(Element.prototype.animate).toHaveBeenCalledOnce()
  unmount()
  expect(cancel).toHaveBeenCalledOnce()
})

it('leaves a reduced-motion page visible from the first render', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  Element.prototype.animate = vi.fn()
  const { container } = render(<Page extra />)
  expect(Element.prototype.animate).not.toHaveBeenCalled()
  expect(container.querySelector('[data-reveal-state]')).toBeNull()
})
