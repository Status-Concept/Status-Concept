import { use } from 'react'
import { hasPortuguese, loadPortuguese } from '../utils/portuguese'
import { reloadOnce } from '../utils/reloadOnce'

let arriving

/** Holds a Portuguese page until its texts are here. The page the visitor was reading stays meanwhile. */
export function usePortuguese(pt) {
  if (!pt || hasPortuguese()) return
  // After a publication the old file is gone, and a reload brings the new one (as in src/utils/lazyPage.js).
  arriving ??= loadPortuguese().catch(error => {
    if (reloadOnce()) return new Promise(() => {})
    arriving = undefined
    throw error
  })
  use(arriving)
}
