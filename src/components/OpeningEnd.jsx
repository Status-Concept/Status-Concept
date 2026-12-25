import { useEffect } from 'react'
import { closeOpening } from '../utils/opening'

/**
 * Sits beside the page: its effect runs once the page is there. The drawn view leaves when the page's own
 * photograph is ready to show, so nothing blinks, and never waits long for it.
 */
export default function OpeningEnd() {
  useEffect(() => {
    if (!document.getElementById('opening')) return
    const photo = document.querySelector('#root main img[fetchpriority="high"]:not([loading="lazy"])')
    const ready = Promise.resolve(photo?.decode?.()).catch(() => {})
    Promise.race([ready, new Promise(resolve => setTimeout(resolve, 400))]).then(closeOpening)
  }, [])
  return null
}
