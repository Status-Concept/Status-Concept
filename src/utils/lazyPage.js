import { createElement, lazy } from 'react'
import { reloadOnce } from './reloadOnce'

// React keeps a failed load for good. These pages get a new one when the visitor opens another address.
const failed = new Set()
export function openFailedPagesAgain() {
  failed.forEach(renew => renew())
  failed.clear()
}

/**
 * A page that loads when it is opened. After a publication its old file is gone, and a reload brings the new
 * one. Only whole pages do this: the search, the colours and the message of the form say by themselves that
 * they could not load, and what the visitor has typed stays.
 */
export function lazyPage(load) {
  let page
  const renew = () => {
    page = lazy(() => load().catch(error => {
      if (reloadOnce()) return new Promise(() => {})
      failed.add(renew)
      throw error
    }))
  }
  renew()
  return props => createElement(page, props)
}
