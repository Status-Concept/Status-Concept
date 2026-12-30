import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { followHistory } from './hooks/useBackToClose'
import { withLang } from './utils/language'
import { openingInSight } from './utils/opening'

// The same page in either language, at any address it has had.
const pageOf = pathname => withLang(pathname, 'en')

export default function ScrollToTop() {
  const { pathname, search, key, state } = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef(new Map())
  const navigate = useNavigate()
  const go = useRef(navigate)
  useEffect(() => { go.current = navigate })
  useEffect(() => followHistory((...page) => go.current(...page)), [])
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
    // Applying a filter creates a new history entry, but not a scroll event.
    // Record the inherited position before the visitor opens a result immediately.
    if (state?.keepPlace && navigationType !== 'POP') positions.current.set(key, window.scrollY)
    const scrollY = positions.current.get(key)
    if (navigationType === 'POP' && scrollY !== undefined && /\/(products(\/[^/]+)?|favorites)\/?$/.test(pathname)) {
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
    // A link or a search opens its page from the top, also when only the query changes or the page is the one
    // on screen. The language and the colours replace the address, and a filter asks to keep the place.
    const sameAddress = previous && pathname === previous.pathname && search === previous.search
    const opened = key !== previous?.key && !state?.keepPlace
      && (navigationType === 'PUSH' || (navigationType === 'REPLACE' && sameAddress))
    // Whoever already moved down the drawn first screen stays there when the site takes its place.
    const drawn = !previous && openingInSight()
    if (!drawn && (!previous || pageOf(pathname) !== pageOf(previous.pathname) || opened)) window.scrollTo(0, 0)

    previousLocation.current = { pathname, search, key }
  }, [pathname, search, key, state, navigationType])

  return <p className="sr-only" aria-live="polite" data-no-translate>{page}</p>
}
