import { use } from 'react'
import { hasPortuguese, loadPortuguese } from '../utils/portuguese'
import { reloadOnce } from '../utils/reloadOnce'

let arriving

/** After a failure, the next change to Portuguese asks for its texts again. */
export const askForPortugueseAgain = () => { arriving = undefined }

/**
 * Holds a Portuguese page until its texts are here. The page the visitor was reading stays meanwhile.
 * False when they could not come: the site then stays in English (src/components/PortugueseMissing.jsx).
 */
export function usePortuguese(pt) {
  if (!pt || hasPortuguese()) return true
  // After a publication the old file is gone, and a reload brings the new one (as in src/utils/lazyPage.js).
  arriving ??= loadPortuguese().then(() => true, error => {
    if (reloadOnce()) return new Promise(() => {})
    console.error('The Portuguese texts failed to load', error)
    return false
  })
  return use(arriving)
}
