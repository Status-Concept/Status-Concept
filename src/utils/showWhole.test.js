import { afterEach, expect, it, vi } from 'vitest'
import { showWhole } from './showWhole'

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks() })

// A row from 0 to 300, 900 wide inside, with one card in it.
const reach = (left, width, { keyboard = true, slides = true } = {}) => {
  document.body.innerHTML = `<div style="overflow-x: ${slides ? 'auto' : 'visible'}"><p><a href="/x">Card</a></p></div>`
  const row = document.querySelector('div')
  const card = document.querySelector('a')
  Object.defineProperties(row, { scrollWidth: { value: 900 }, clientWidth: { value: 300 }, scrollLeft: { value: 100, writable: true } })
  Object.defineProperty(document.documentElement, 'clientWidth', { value: 1000, configurable: true })
  row.getBoundingClientRect = () => ({ left: 0, right: 300 })
  card.getBoundingClientRect = () => ({ left, right: left + width, width })
  vi.spyOn(card, 'matches').mockReturnValue(keyboard)
  showWhole({ target: card })
  return row.scrollLeft
}

it('slides the row until the card the keyboard reached is whole, with its ring', () => {
  expect(reach(200, 180)).toBe(100 + 86)
  expect(reach(-40, 180)).toBe(100 - 46)
})

it('shows the start of a card wider than the row', () => {
  expect(reach(50, 400)).toBe(100 + 44)
})

it('leaves the row where it is for a card in sight, for a click and outside a row that slides', () => {
  expect(reach(60, 180)).toBe(100)
  expect(reach(200, 180, { keyboard: false })).toBe(100)
  expect(reach(200, 180, { slides: false })).toBe(100)
})
