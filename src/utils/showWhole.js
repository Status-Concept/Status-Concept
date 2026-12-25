// The keyboard ring around what is reached: its line and the space before it.
const RING = 6

/**
 * Moves the page to the whole card, and slides a row sideways, until what the keyboard reached is whole. A browser leaves alone what is already
 * half in sight, and the ring is then cut on that side.
 */
export function showWhole({ target }) {
  if (!target.matches(':focus-visible')) return
  // The link of a card is its name, under the photograph, and the ring goes round the whole card. In a tall text box a browser
  // shows the line to write on, and not always the rest of the box.
  const whole = target.matches('.rd-card-link') ? target.closest('.rd-product-card, .rd-product-row, .account-favorite-card') : target.closest('textarea')
  whole?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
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
