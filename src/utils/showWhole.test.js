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

it('brings the whole card, or the whole text box, when the keyboard is in it', () => {
  document.body.innerHTML = '<article class="rd-product-card"><img alt=""><a class="rd-card-link" href="/x">Card</a><button>Save</button></article><textarea></textarea>'
  const card = document.querySelector('article')
  const [link, save] = document.querySelectorAll('a, button')
  card.scrollIntoView = vi.fn()
  const keyboard = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (rule) { return rule === ':focus-visible' || keyboard.call(this, rule) })
  showWhole({ target: save })
  expect(card.scrollIntoView).not.toHaveBeenCalled()
  showWhole({ target: link })
  expect(card.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  const box = document.querySelector('textarea')
  box.scrollIntoView = vi.fn()
  showWhole({ target: box })
  expect(box.scrollIntoView).toHaveBeenCalled()
})

it('leaves the row where it is for a card in sight, for a click and outside a row that slides', () => {
  expect(reach(60, 180)).toBe(100)
  expect(reach(200, 180, { keyboard: false })).toBe(100)
  expect(reach(200, 180, { slides: false })).toBe(100)
})

it('lets go of what is held beside the rest of the page while the keyboard is in one that is out of sight', () => {
  document.body.innerHTML = '<style>section { position: sticky }</style><div id="main"><section><p><button>1</button><button>2</button></p></section><a href="/x">Next</a></div>'
  document.documentElement.style.scrollPadding = '80px 0px 90px'
  const [gallery, one, two, next] = document.querySelectorAll('section, button, a')
  const at = bottom => { one.getBoundingClientRect = () => ({ top: bottom - 60, bottom, left: 0, right: 60, width: 60 }) }
  const keyboard = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (rule) { return rule === ':focus-visible' || keyboard.call(this, rule) })
  one.scrollIntoView = vi.fn()

  at(window.innerHeight - 100)
  showWhole({ target: one })
  expect(gallery.style.position).toBe('')

  at(window.innerHeight - 40)
  showWhole({ target: one })
  expect(gallery.style.position).toBe('static')
  expect(one.scrollIntoView).toHaveBeenCalled()

  one.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: two }))
  expect(gallery.style.position).toBe('static')
  two.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: next }))
  expect(gallery.style.position).toBe('')
  // The header is held too, and stays.
  document.getElementById('main').id = ''
  showWhole({ target: one })
  expect(gallery.style.position).toBe('')
  document.documentElement.style.scrollPadding = ''
})

it('leaves the page where it is when Esc closes what the mouse opened', () => {
  document.body.innerHTML = '<textarea></textarea>'
  const box = document.querySelector('textarea')
  const keyboard = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (rule) { return rule === ':focus-visible' || keyboard.call(this, rule) })
  box.scrollIntoView = vi.fn()
  const press = key => window.dispatchEvent(new KeyboardEvent('keydown', { key }))

  window.dispatchEvent(new Event('pointerdown'))
  press('Escape')
  showWhole({ target: box })
  expect(box.scrollIntoView).not.toHaveBeenCalled()
  press('Tab')
  press('Escape')
  showWhole({ target: box })
  expect(box.scrollIntoView).toHaveBeenCalled()
})
