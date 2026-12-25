// The keyboard ring around what is reached: its line and the space before it.
const RING = 6

// Esc also closes what the mouse opened, and a browser then shows the ring where the focus goes back to: the page stays where it is.
let withKeyboard = true
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', () => { withKeyboard = false }, true)
  window.addEventListener('keydown', ({ key }) => { withKeyboard ||= key !== 'Escape' }, true)
}

// The photographs of a product, or the selection in My Terrace, are held beside the rest of the page.
function heldAround(target) {
  for (let node = target.closest('#main') && target.parentElement; node && node.id !== 'main'; node = node.parentElement) {
    if (node.style.position === 'static' || getComputedStyle(node).position === 'sticky') return node
  }
}

/**
 * In a low window the end of what is held is under the foot of the window, a bar or the cookie notice, and moving the page does not lift it:
 * it is let go while the keyboard is in it.
 */
function letGo(held, target) {
  const { top, bottom } = target.getBoundingClientRect()
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement)
  if (top >= parseFloat(scrollPaddingTop) - RING && bottom + RING <= window.innerHeight - parseFloat(scrollPaddingBottom)) return
  held.style.position = 'static'
  target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  const hold = ({ relatedTarget }) => {
    if (held.contains(relatedTarget)) return
    held.style.position = ''
    held.removeEventListener('focusout', hold)
  }
  held.addEventListener('focusout', hold)
}

/**
 * Moves the page to the whole card, and slides a row sideways, until what the keyboard reached is whole. A browser leaves alone what is already
 * half in sight, and the ring is then cut on that side.
 */
export function showWhole({ target }) {
  if (!withKeyboard || !target.matches(':focus-visible')) return
  // The link of a card is its name, under the photograph, and the ring goes round the whole card. In a tall text box a browser
  // shows the line to write on, and not always the rest of the box.
  const whole = target.matches('.rd-card-link') ? target.closest('.rd-product-card, .rd-product-row, .account-favorite-card') : target.closest('textarea')
  whole?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  const held = heldAround(target)
  if (held) letGo(held, target)
  for (let row = target.parentElement; row && row !== document.body; row = row.parentElement) {
    if (row.scrollWidth <= row.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(row).overflowX)) continue
    const item = target.getBoundingClientRect()
    const frame = row.getBoundingClientRect()
    const right = Math.min(frame.right, document.documentElement.clientWidth)
    // Wider than the row: its start is what matters.
    if (item.left - RING < frame.left || item.width + 2 * RING > right - frame.left) row.scrollLeft += item.left - RING - frame.left
    else if (item.right + RING > right) row.scrollLeft += item.right + RING - right
    return
  }
}
