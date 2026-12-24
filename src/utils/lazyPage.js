import { lazy } from 'react'
import { reloadOnce } from './reloadOnce'

/**
 * A page that loads when it is opened. After a publication its old file is gone, and a reload brings the new
 * one. Only whole pages do this: the search, the colours and the message of the form say by themselves that
 * they could not load, and what the visitor has typed stays.
 */
export const lazyPage = load => lazy(() => load().catch(error => {
  if (reloadOnce()) return new Promise(() => {})
  throw error
}))
