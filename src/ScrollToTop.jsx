import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { skipClosedOverlays } from './hooks/useBackToClose'
import { stripLangFromPath } from './utils/language'

export default function ScrollToTop() {
  const { pathname, search, key, state } = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef(new Map())
  useEffect(skipClosedOverlays, [])
  // Layout effects stop listening before the next page is laid out. A shorter page moves
  // the scroll position, and that event must not replace the place the visitor left.
  useLayoutEffect(() => {
    const remember = () => {
      const cache = positions.current
      cache.set(key, window.scrollY)
      if (cache.size > 60) cache.delete(cache.keys().next().value)
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [key])
  const previousLocation = useRef(null)
  // Nothing is loaded again between two pages, so the name of the new one is said here.
  const [page, setPage] = useState('')
  const lastPage = useRef(pathname)
  useEffect(() => {
    if (lastPage.current === pathname) return undefined
    lastPage.current = pathname
    const wait = setTimeout(() => setPage(document.title), 500)
    return () => clearTimeout(wait)
  }, [pathname])

  useLayoutEffect(() => {
    const previous = previousLocation.current
    const previousCollection = new URLSearchParams(previous?.search || '').get('collection')
    const currentCollection = new URLSearchParams(search).get('collection')
    const openedCollection = pathname === previous?.pathname
      && currentCollection
      && currentCollection !== previousCollection

    const scrollY = positions.current.get(key)
    if (navigationType === 'POP' && scrollY && /\/products(\/[^/]+)?\/?$/.test(pathname)) {
      // Lazy routes may mount after the location changes.
      const observer = new ResizeObserver(() => {
        if (document.body.scrollHeight < scrollY + window.innerHeight) return
        window.scrollTo(0, scrollY)
        observer.disconnect()
      })
      observer.observe(document.body)
      const timeout = setTimeout(() => observer.disconnect(), 2000)
      previousLocation.current = { pathname, search, key }
      return () => { observer.disconnect(); clearTimeout(timeout) }
    }
    // A module of the same set changes only the query, but opens as a new page.
    const openedPiece = navigationType !== 'POP' && state?.fromTop && key !== previous?.key
    const samePage = previous && stripLangFromPath(pathname) === stripLangFromPath(previous.pathname)
    // Changing the language keeps the visitor at the same place of the page.
    if (!samePage || openedCollection || openedPiece) {
      window.scrollTo(0, 0)
    }

    previousLocation.current = { pathname, search, key }
  }, [pathname, search, key, state, navigationType])

  return <p className="sr-only" aria-live="polite" data-no-translate>{page}</p>
}
