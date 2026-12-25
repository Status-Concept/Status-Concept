import { CatalogueWhitePhotos } from '../utils/catalogueWhitePhotos'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from './Header'
import MobileMenu from './MobileMenu'
import Footer from './Footer'
import { isListingPath } from '../utils/categoryPaths'
import { getLangFromPath, stripLangFromPath, withLang } from '../utils/language'
import { openingInSight } from '../utils/opening'
import { showWhole } from '../utils/showWhole'

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  // The same function at each redraw: a new one would move the focus back to the start of the menu.
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const location = useLocation()
  const navigate = useNavigate()
  const pagePath = stripLangFromPath(location.pathname)
  const isHome = pagePath === '/'
  const whiteProductPhotos = isListingPath(pagePath) || pagePath.startsWith('/product/')
  const contentRef = useRef(null)
  const query = new URLSearchParams(location.search)
  const catalogueView = isListingPath(pagePath)
    ? [query.get('cat'), query.get('browse'), query.get('collection')].join('/')
    : ''

  useLayoutEffect(() => {
    // The site takes the place of the drawn first screen without a change to see.
    if (openingInSight() || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const entrance = contentRef.current?.animate?.([{ opacity: .88 }, { opacity: 1 }], {
      duration: 200, easing: 'ease-out',
    })
    return () => entrance?.cancel()
  }, [location.pathname, catalogueView])
  const hasPageSpecificBack = isListingPath(pagePath)
    || pagePath.startsWith('/product/')
    || /^\/staff\/deliveries\/[^/]+$/.test(pagePath)
  const showHistoryBack = pagePath !== '/' && !hasPageSpecificBack

  const goBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1)
      return
    }
    navigate(withLang('/', getLangFromPath(location.pathname)))
  }

  return (
    <div onFocus={showWhole} style={{ fontFamily: "var(--font-body)", color: "var(--text-dark)", background: "var(--white)", minHeight: "100vh", overflowX: "clip", paddingTop: isHome ? 0 : "var(--header-h)" }}>
      <a href="#main" className="skip-link" onClick={(event) => {
        event.preventDefault()
        const content = document.getElementById('main')
        content?.focus({ preventScroll: true })
        content?.scrollIntoView({ block: 'start' })
      }}>{getLangFromPath(location.pathname) === 'pt' ? 'Saltar para o conteúdo' : 'Skip to content'}</a>
      <Header overlayOnHome={isHome} onOpenMenu={() => setMenuOpen(true)} />
      <MobileMenu open={menuOpen} onClose={closeMenu} />
      {showHistoryBack && (
        <div className="site-history-back-wrap">
          <button type="button" className="rd-detail-back" onClick={goBack}>
            <span aria-hidden="true">←</span>
            <span>{getLangFromPath(location.pathname) === 'pt' ? 'Voltar' : 'Back'}</span>
          </button>
        </div>
      )}
      <div ref={contentRef} id="main" className="statvs-content" data-catalogue-images={whiteProductPhotos ? "white" : undefined} tabIndex={-1}><CatalogueWhitePhotos.Provider value={whiteProductPhotos}>{children}</CatalogueWhitePhotos.Provider></div>
      <Footer />
    </div>
  )
}
