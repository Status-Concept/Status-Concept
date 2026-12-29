import './terraceArc.css'

function centre(element) {
  const box = element?.getBoundingClientRect()
  if (!box?.width || !box.height) return
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  if (x > 0 && x < window.innerWidth && y > 0 && y < window.innerHeight) return { x, y }
}

function photoOf(button, gallery, index) {
  if (gallery) {
    const strip = gallery.querySelector('.rd-mobile-gallery-track')
    const main = strip?.clientWidth ? strip.children[index] : gallery.querySelector('.rd-desktop-main-image')
    return main?.querySelector('img')
  }
  const card = button.closest('.rd-product-media, .rd-product-row, .collection-photo, .account-favorite-card')
  const setting = card?.querySelector('.rd-product-ambient[data-ready]')
  if (setting && Number(getComputedStyle(setting).opacity) > .5) return setting.querySelector('img')
  return card?.querySelector(':scope > img, :scope > div > img')
}

// Copy the loaded pixels, including the selected fabric, without fetching a second image.
function thumbnail(photo) {
  if (!photo?.complete || !photo.naturalWidth) return
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const ratio = 224 / Math.max(photo.naturalWidth, photo.naturalHeight)
  canvas.width = Math.round(photo.naturalWidth * ratio)
  canvas.height = Math.round(photo.naturalHeight * ratio)
  context.drawImage(photo, 0, 0, canvas.width, canvas.height)
  return canvas
}

// A quadratic curve, sampled once. Only transform and opacity change during the flight.
function arc(from, to, endScale) {
  const bend = Math.min(196, Math.hypot(to.x - from.x, to.y - from.y) * .36)
  const middle = (from.x + to.x) / 2
  const cx = Math.max(32, Math.min(window.innerWidth - 32, middle + (from.x < to.x ? -bend : bend)))
  const cy = Math.abs(to.y - from.y) > 80 ? 16 : from.y + bend
  return Array.from({ length: 21 }, (_, i) => {
    const t = i / 20
    const u = 1 - t
    const x = u * u * from.x + 2 * t * u * cx + t * t * to.x
    const y = u * u * from.y + 2 * t * u * cy + t * t * to.y
    return { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${u + t * endScale})`, opacity: Math.min(1, u * 6) }
  })
}

let stop

export function terraceArc(button, wasSaved, gallery, index) {
  stop?.()
  const motion = window.matchMedia?.('(prefers-reduced-motion: no-preference)')
  if (wasSaved || !motion?.matches || !button.animate) return

  const control = new AbortController()
  let copy, animation
  // Measure after the count updates, as the first saved piece shifts the heart.
  const frame = requestAnimationFrame(() => {
    if (!button.isConnected) return cancel()
    const icon = button.querySelector('svg, span') || button
    const heart = document.querySelector('.terrace-nav svg')
    const to = centre(heart)
    if (!to || button.closest('dialog[open]') || !document.elementFromPoint(to.x, to.y)?.closest('.terrace-nav')) {
      animation = icon.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 200)
    } else {
      const photo = photoOf(button, gallery, index)
      const image = thumbnail(photo)
      const from = (image && centre(photo)) || centre(icon)
      if (!from) return cancel()
      copy = image || heart.cloneNode(true)
      copy.classList.add('terrace-arc')
      copy.setAttribute('aria-hidden', 'true')
      document.body.append(copy)
      animation = copy.animate(arc(from, to, image ? .16 : .8), { duration: 440, easing: 'ease-in-out' })
    }
    animation.finished.then(cancel, cancel)
  })
  const cancel = () => {
    control.abort()
    cancelAnimationFrame(frame)
    animation?.cancel()
    copy?.remove()
    if (stop === cancel) stop = null
  }
  stop = cancel
  const options = { signal: control.signal, capture: true }
  for (const event of ['scroll', 'resize', 'pointerdown', 'click', 'keydown', 'popstate', 'pagehide']) window.addEventListener(event, cancel, options)
  window.navigation?.addEventListener('navigate', cancel, options)
  motion.addEventListener('change', cancel, options)
}
