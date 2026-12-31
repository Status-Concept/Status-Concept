// Movement answers what the person did, with the site's own curve. Nobody who asked for less motion gets any.
const settle = 'cubic-bezier(.16, 1, .3, 1)'
const moves = node => Boolean(node?.animate && window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches)
const middle = box => [box.left + box.width / 2, box.top + box.height / 2]

/** From the list, or from the piece it copies, to its place on the plan. */
export function fly(node, from) {
  if (!moves(node) || !from?.width) return
  const to = node.getBoundingClientRect()
  const [[x, y], [toX, toY]] = [middle(from), middle(to)]
  node.classList.add('is-flying')
  const landed = () => node.classList.remove('is-flying')
  node.firstElementChild.animate([
    { transform: `translate(${x - toX}px, ${y - toY}px) scale(${from.width / to.width}, ${from.height / to.height})` },
    { transform: 'none' },
  ], { duration: 620, easing: settle }).finished.then(landed, landed)
}

/** The page already drew the piece turned, so it starts a quarter back. */
export function turnIn(node, from) {
  if (!moves(node)) return
  const [[x, y], [toX, toY]] = [middle(from), middle(node.getBoundingClientRect())]
  // The box changes shape at once: only the picture turns.
  node.style.transition = 'none'
  const turning = node.firstElementChild.animate([{ transform: `translate(${x - toX}px, ${y - toY}px) rotate(-90deg)` }, { transform: 'none' }], { duration: 460, easing: settle })
  const free = () => { node.style.transition = '' }
  turning.finished.then(free, free)
}

/** A piece let go of comes to rest. */
export const land = node => { if (moves(node)) node.firstElementChild.animate([{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 340, easing: settle }) }

/** The plan forgets the piece at once; a copy of it fades. */
export function fade(node) {
  if (!moves(node)) return
  const copy = node.cloneNode(true)
  copy.inert = true
  delete copy.dataset.piece
  copy.classList.add('is-leaving')
  node.parentElement.append(copy)
  const gone = () => copy.remove()
  copy.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.9)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.then(gone, gone)
}

/** The saved plan is laid piece by piece when the page opens. */
export function lay(nodes) {
  nodes.slice(0, 14).forEach((node, index) => {
    if (moves(node)) node.animate([{ opacity: 0, transform: 'translateY(-16px) scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120 + index * 45, easing: settle, fill: 'backwards' })
  })
}
