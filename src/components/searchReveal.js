// The field is always full size. A round opening follows its left edge as
// the magnifier travels, so the glyph, caret and type never stretch.
export function searchReveal(panel, trigger, onClose) {
  const motion = window.matchMedia?.('(prefers-reduced-motion: no-preference)')
  if (!motion?.matches || !panel.animate || !trigger) return

  const field = panel.querySelector('.site-search-form')
  const lens = field.querySelector('svg')
  const start = trigger.getBoundingClientRect()
  const end = lens.getBoundingClientRect()
  const bar = field.getBoundingClientRect()
  const box = panel.getBoundingClientRect()
  const x = start.left + start.width / 2
  const y = start.top + start.height / 2
  if (!start.width || !end.width || y < 0 || y > box.bottom || x < 0 || x > box.right) return

  const dx = x - end.left - end.width / 2
  const dy = y - end.top - end.height / 2
  // Results may change the dialog height before the reverse journey.
  const inset = (top, right, bottom, left, radius) =>
    `inset(${top - box.top}px ${box.right - right}px calc(100% - ${bottom - box.top}px) ${left - box.left}px round ${radius}px)`
  const button = inset(y - 22, x + 22, y + 22, x - 22, 22)
  const row = inset(bar.top, bar.right, bar.bottom - 4, Math.max(0, bar.left - 16), 32)
  const ease = getComputedStyle(panel).getPropertyValue('--ease-out-expo').trim() || 'ease-out'
  const duration = 300
  // Hold the circle when reversing until React removes the dialog.
  const timing = { duration, fill: 'backwards' }
  const fade = element => element.animate([
    { opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1, offset: .86 }, { opacity: 1 },
  ], timing)
  const opening = [
    panel.animate([
      { clipPath: button, easing: 'ease-in-out' },
      { clipPath: row, offset: .62, easing: ease },
      { clipPath: 'inset(0px 0px -80px 0px round 0px)' },
    ], timing),
    lens.animate([
      { transform: `translate(${dx}px,${dy}px) scale(1.1)`, easing: 'ease-in-out' },
      { transform: 'none', offset: .62 },
      { transform: 'none' },
    ], timing),
    ...Array.from(panel.querySelectorAll('.site-search-heading, input, .site-search-close'), fade),
  ]
  const scrim = panel.parentElement.querySelector('.site-search-scrim')
  if (scrim) opening.push(scrim.animate([{ opacity: 0 }, { opacity: 1, offset: .62 }, { opacity: 1 }], timing))

  let closing = false
  const finish = () => {
    if (closing) return
    for (const animation of opening) if (animation.playState === 'running') animation.finish()
  }
  const controller = new AbortController()
  const options = { signal: controller.signal }
  const cancel = () => {
    controller.abort()
    for (const animation of opening) animation.cancel()
  }
  const interrupt = () => {
    cancel()
    if (closing) onClose()
  }
  panel.addEventListener('keydown', finish, options)
  panel.addEventListener('beforeinput', finish, options)
  panel.addEventListener('scroll', interrupt, options)
  window.addEventListener('resize', interrupt, options)
  motion.addEventListener('change', interrupt, options)
  return {
    cancel,
    dismiss() {
      if (closing) return
      if (controller.signal.aborted) return onClose()
      closing = true
      // The clear action only exists once the visitor has typed a query.
      const clear = field.querySelector('.site-search-clear')
      if (clear) {
        const action = fade(clear)
        action.finish()
        opening.push(action)
      }
      for (const animation of opening) {
        animation.updatePlaybackRate(-duration / 170)
        animation.play()
      }
      opening[0].finished.then(() => {
        if (!controller.signal.aborted) onClose()
      }, () => {})
    },
  }
}
