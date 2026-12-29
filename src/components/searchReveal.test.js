import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { searchReveal } from './searchReveal'

const box = (left, top, width, height) => () => ({ left, top, width, height, right: left + width, bottom: top + height })
let lens, panel, input, motion, effects, close, reveal

beforeEach(() => {
  document.body.innerHTML = `<button></button><div class="site-search-scrim"></div>
    <section><div class="site-search-heading">Search</div>
    <form class="site-search-form"><svg></svg><input><button class="site-search-close"></button></form></section>`
  lens = document.querySelector('button')
  panel = document.querySelector('section')
  input = panel.querySelector('input')
  lens.getBoundingClientRect = box(242, 10, 44, 44)
  panel.getBoundingClientRect = box(0, 0, 390, 844)
  panel.querySelector('form').getBoundingClientRect = box(20, 20, 350, 72)
  panel.querySelector('svg').getBoundingClientRect = box(20, 45, 20, 20)
  motion = Object.assign(new EventTarget(), { matches: true })
  vi.spyOn(window, 'matchMedia').mockReturnValue(motion)
  close = vi.fn()
  effects = []
  for (const element of document.body.querySelectorAll('*')) {
    element.animate = (frames, timing) => {
      let end
      const effect = {
        element, frames, timing, playState: 'running', play: vi.fn(), cancel: vi.fn(), updatePlaybackRate: vi.fn(),
        finished: new Promise(resolve => { end = resolve }), finish: vi.fn(() => end()),
      }
      effects.push(effect)
      return effect
    }
  }
})

afterEach(() => {
  reveal?.cancel()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

it('reveals from the live lens and finishes for typing without consuming the keystroke', () => {
  reveal = searchReveal(panel, lens, close)
  expect(effects[0].frames[0].clipPath).toContain('10px 104px calc(100% - 54px) 242px round 22px')
  expect(effects[1].frames[0].transform).toContain('translate(234px,-23px)')
  expect(input.dispatchEvent(new Event('beforeinput', { bubbles: true, cancelable: true }))).toBe(true)
  for (const effect of effects) expect(effect.finish).toHaveBeenCalledOnce()
  expect(close).not.toHaveBeenCalled()
})

it('reverses once, then removes the panel when the round end frame is reached', async () => {
  reveal = searchReveal(panel, lens, close)
  reveal.dismiss()
  reveal.dismiss()
  expect(close).not.toHaveBeenCalled()
  for (const effect of effects) {
    expect(effect.timing.fill).toBe('backwards')
    expect(effect.updatePlaybackRate.mock.calls[0][0]).toBeLessThan(0)
    expect(effect.play).toHaveBeenCalledOnce()
    effect.finish()
  }
  await Promise.resolve()
  expect(close).toHaveBeenCalledOnce()
})

it('keeps the moving lens clear of the heading and a later clear button', () => {
  reveal = searchReveal(panel, lens, close)
  const clear = document.createElement('button')
  clear.className = 'site-search-clear'
  input.after(clear)
  clear.animate = input.animate
  const initial = effects.length
  reveal.dismiss()
  expect(effects).toHaveLength(initial + 1)
  expect(effects.at(-1).finish).toHaveBeenCalledOnce()
  const heading = effects.find(effect => effect.element.className === 'site-search-heading')
  expect(heading.frames).toEqual(effects.at(-1).frames)
  expect(heading.frames[1]).toEqual({ opacity: 0, offset: .6 })
})

it.each(['resize', 'scroll', 'change'])('clears stale positions after %s and allows immediate dismissal', event => {
  reveal = searchReveal(panel, lens, close)
  const source = { resize: window, scroll: panel, change: motion }[event]
  source.dispatchEvent(new Event(event))
  for (const effect of effects) expect(effect.cancel).toHaveBeenCalledOnce()
  expect(close).not.toHaveBeenCalled()
  reveal.dismiss()
  expect(close).toHaveBeenCalledOnce()
})

it('does not close a later search if navigation interrupts the reverse journey', async () => {
  reveal = searchReveal(panel, lens, close)
  reveal.dismiss()
  reveal.cancel()
  effects[0].finish()
  await Promise.resolve()
  expect(close).not.toHaveBeenCalled()
})

it('leaves the search usable with reduced motion or a hidden magnifier', () => {
  motion.matches = false
  expect(searchReveal(panel, lens, close)).toBeUndefined()
  motion.matches = true
  lens.getBoundingClientRect = box(0, -100, 44, 44)
  expect(searchReveal(panel, lens, close)).toBeUndefined()
  expect(effects).toHaveLength(0)
})
