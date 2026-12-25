import { useEffect } from 'react'
import { closeOpening } from '../utils/opening'

/**
 * Sits beside the page: its effect runs once the page is there. When the drawn view already shows the photograph,
 * it leaves only once the page's own is ready to show, so nothing blinks, and never waits long for it. When the
 * photograph has not arrived there is nothing to blink, and the page is handed over at once.
 */
export default function OpeningEnd() {
  useEffect(() => {
    if (!document.getElementById('opening')) return
    const main = 'main img[fetchpriority="high"]:not([loading="lazy"])'
    if (!document.querySelector(`#opening ${main}`)?.complete) return closeOpening()
    const photo = document.querySelector(`#root ${main}`)
    const ready = Promise.resolve(photo?.decode?.()).catch(() => {})
    Promise.race([ready, new Promise(resolve => setTimeout(resolve, 400))]).then(closeOpening)
  }, [])
  return null
}
