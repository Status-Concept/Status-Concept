// jsdom lacks a few browser APIs the app touches on mount (scroll-animation
// observers, media queries). Stub them so component mounts don't throw.
import { afterEach, vi } from 'vitest'
import { configure } from '@testing-library/react'
import { loadPortuguese } from '../utils/portuguese'
import { forgetTyped } from '../utils/typedEnquiry'

// Each test is a visit of its own.
afterEach(forgetTyped)

// The 1 s default for findBy/waitFor runs out when every core is busy with a full run,
// and lazy pages then look missing. The test timeout in vitest.config.js covers the rest.
configure({ asyncUtilTimeout: 20000 })

class IONoop {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
globalThis.IntersectionObserver = globalThis.IntersectionObserver || IONoop
globalThis.ResizeObserver = globalThis.ResizeObserver || IONoop

if (!globalThis.matchMedia) {
  globalThis.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })
}

// jsdom ships a scrollTo that logs "Not implemented" — replace it outright.
globalThis.scrollTo = vi.fn()
if (globalThis.window) globalThis.window.scrollTo = globalThis.scrollTo

// The site brings these with the first Portuguese page (src/utils/portuguese.test.jsx reads that moment).
await loadPortuguese()

// jsdom has no layout to scroll.
if (globalThis.Element) Element.prototype.scrollIntoView ||= () => {}
