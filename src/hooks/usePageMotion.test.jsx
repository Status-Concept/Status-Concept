import { useRef } from 'react'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { usePageMotion } from './usePageMotion'

function Page({ extra = false, view = 'lounge' }) {
  const ref = useRef(null)
  usePageMotion(ref, view)
  return <main ref={ref}>
    <h1 data-reveal="">Lounge</h1>
    {extra && <section><p data-reveal="">New set</p></section>}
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
  rerender(<Page />)
  await waitFor(() => expect(watched.size).toBe(0))
  expect(Element.prototype.animate).toHaveBeenCalledOnce()
  rerender(<Page view="sofa" />)
  expect(Element.prototype.animate).toHaveBeenCalledTimes(2)
  act(() => {
    motion.matches = true
    motion.dispatchEvent(new Event('change'))
  })
  expect(watched.size).toBe(0)
  expect(heading.hasAttribute('data-reveal-state')).toBe(false)
  expect(cancel).toHaveBeenCalledTimes(2)
})

it('leaves a reduced-motion page visible from the first render', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  Element.prototype.animate = vi.fn()
  const { container } = render(<Page extra />)
  expect(Element.prototype.animate).not.toHaveBeenCalled()
  expect(container.querySelector('[data-reveal-state]')).toBeNull()
})
