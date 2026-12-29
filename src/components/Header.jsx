import { Fragment, lazy, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getLangFromPath, rememberLanguage, stripLangFromPath, withLang } from '../utils/language'
import LocalizedLink from './LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { PRODUCT_MENU } from '../data/productMenu'
import ProductMenuItems from './ProductMenuItems'
import { isListingPath } from '../utils/categoryPaths'
import BrandLogo from './BrandLogo'
import { SITE_FEATURES } from '../config/sitePhase'
import PageErrorBoundary from './PageErrorBoundary'

// A failed file is remembered by `lazy`, so each new try needs its own.
const loadSearch = () => import('./SearchPanel')
const searchPanel = () => lazy(loadSearch)
const prepareSearch = () => { loadSearch().catch(() => {}) } // The boundary handles a failed open.

export default function Header({ onOpenMenu, overlayOnHome }) {
  const { favorites } = useFavorites()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, profile, user } = useAuth()
  const firstName = (profile?.name || user?.email || "").split(/[\s@]/)[0]
  const [langOpen, setLangOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [searchSource, setSearchSource] = useState(null)
  const searchOpen = searchSource !== null
  const [SearchPanel, setSearchPanel] = useState(searchPanel)
  const searchTrigger = useRef(null)
  const closeSearch = useCallback(() => setSearchSource(null), [])
  const closeFailedSearch = () => {
    closeSearch()
    setSearchPanel(searchPanel())
    searchTrigger.current?.focus()
  }
  const [atTop, setAtTop] = useState(true)
  const overHero = overlayOnHome && atTop && !productsOpen
  const [activeCategory, setActiveCategory] = useState(PRODUCT_MENU[0].key)
  const productsNav = useRef(null)
  // Crossing from the heading to the list or from a row to its pictures
  // briefly takes the pointer outside the target or over another row.
  const hoverTimer = useRef()
  const cancelHover = useCallback(() => window.clearTimeout(hoverTimer.current), [])
  useEffect(() => cancelHover, [cancelHover])
  const openProducts = () => {
    cancelHover()
    setProductsOpen(true)
  }
  const closeProducts = useCallback(() => {
    cancelHover()
    setProductsOpen(false)
    setActiveCategory(PRODUCT_MENU[0].key)
  }, [cancelHover])
  const followProduct = () => startTransition(closeProducts)
  // Escape also works if hovering opened the menu while focus stayed on the page.
  useEffect(() => {
    if (!productsOpen) return
    const dismiss = event => {
      if (event.key !== 'Escape') return
      const nav = productsNav.current
      if (nav?.contains(document.activeElement)) nav.querySelector('.nl').focus()
      closeProducts()
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [productsOpen, closeProducts])
  const inProducts = isListingPath(stripLangFromPath(location.pathname))
  const currentLang = getLangFromPath(location.pathname)

  useLayoutEffect(() => {
    if (!overlayOnHome) return
    const update = () => setAtTop(window.scrollY < 40)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [overlayOnHome])

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      // Avoid stacking the search over a photograph, menu or another search.
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return
      setSearchSource('shortcut')
    }
    document.addEventListener('keydown', handleSearchShortcut)
    return () => document.removeEventListener('keydown', handleSearchShortcut)
  }, [])

  const languages = useRef(null)
  useEffect(() => {
    if (!langOpen) return
    const close = () => setLangOpen(false)
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return
      close()
      languages.current.querySelector('button').focus()
    }
    const closeOutside = (event) => { if (!languages.current.contains(event.target)) close() }
    document.addEventListener('keydown', closeWithEscape)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeWithEscape)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [langOpen])

  const changeLanguage = (lang) => {
    rememberLanguage(lang)
    // The same page in another language takes the place of this one, so Back goes to the page before.
    navigate(withLang(`${stripLangFromPath(location.pathname)}${location.search}${location.hash}`, lang), { replace: true, state: location.state })
    // The button that was pressed goes away with the menu.
    languages.current.querySelector('button').focus()
    setLangOpen(false)
  }

  return (
    <>
    <header className={overHero ? "site-nav header-over-hero" : "site-nav"}>
      <div className="header-main">
        <LocalizedLink to="/" aria-label={currentLang === 'pt' ? 'STATVS, página inicial' : 'STATVS home'} className="brand-logo-link brand-logo-link--header">
          <BrandLogo variant={overHero ? "footer" : "default"} className="brand-logo--header" alt="" fetchPriority="high" />
        </LocalizedLink>
        <nav className="fs nav-desktop" aria-label={currentLang === 'pt' ? 'Principal' : 'Main'}>
          <div
            className="nav-products"
            ref={productsNav}
            onMouseEnter={openProducts}
            onMouseLeave={event => {
              cancelHover()
              if (!event.currentTarget.querySelector(':focus-visible')) {
                hoverTimer.current = window.setTimeout(closeProducts, 200)
              }
            }}
            onFocus={openProducts}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeProducts() }}
          >
            <LocalizedLink
              className="nl"
              aria-current={inProducts ? "page" : undefined}
              aria-expanded={productsOpen}
              aria-controls={productsOpen ? 'product-navigation' : undefined}
              to="/products"
              onClick={followProduct}
            >
              Products
              <Chevron />
            </LocalizedLink>
            {productsOpen && (
              <div className="catalogue-flyout" id="product-navigation">
                <div className="header-products-popover">
                  {PRODUCT_MENU.map(category => {
                    const expanded = activeCategory === category.key
                    return (
                      <Fragment key={category.key}>
                        <LocalizedLink className="menu-category" to={category.to}
                          aria-expanded={expanded}
                          onMouseEnter={() => {
                            cancelHover()
                            hoverTimer.current = window.setTimeout(() => setActiveCategory(category.key), 120)
                          }}
                          onMouseLeave={cancelHover}
                          onFocus={() => setActiveCategory(category.key)} onClick={followProduct}>
                          <span>{category.key === 'sunlounger' && currentLang === 'pt' ? 'Espreguiçadeiras' : category.label}</span>
                          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="m5 2 6 6-6 6" /></svg>
                        </LocalizedLink>
                        {expanded && <ProductMenuItems category={category} pt={currentLang === 'pt'} close={followProduct} />}
                      </Fragment>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
          {[["Materials", "/fabric-library"], [currentLang === "pt" ? "Inspiração" : "Inspiration", "/images"], ["Showrooms", "/about"], ["Contact", "/contact"]].map(([label, path]) => (
            <LocalizedLink key={label} className="nl" aria-current={stripLangFromPath(location.pathname) === path ? "page" : undefined} to={path}>{label}</LocalizedLink>
          ))}
        </nav>
        <div className="header-actions">
          {SITE_FEATURES.accounts && <LocalizedLink className="account-link" data-no-translate to={isAuthenticated ? "/cliente" : "/login"}>{isAuthenticated ? firstName : currentLang === "pt" ? "Entrar" : "Sign in"}</LocalizedLink>}
          <LocalizedLink className="terrace-nav" to="/favorites" aria-label={(currentLang === 'pt' ? 'O meu terraço' : 'My Terrace') + ' (' + favorites.length + ')'} title={currentLang === 'pt' ? 'O meu terraço' : 'My Terrace'}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21" fill={favorites.length ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="M12 21 3.6 12.5C-2 6.4 6.3-1 12 5.4 17.7-1 26 6.4 20.4 12.5Z"/></svg>
            {favorites.length > 0 && <span>{favorites.length}</span>}
          </LocalizedLink>
          <button
            ref={searchTrigger}
            type="button"
            className="header-search-trigger fs"
            aria-label={currentLang === 'pt' ? 'Pesquisar' : 'Search'}
            title={currentLang === 'pt' ? 'Pesquisar' : 'Search'}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-keyshortcuts="Control+K Meta+K"
            onPointerEnter={prepareSearch}
            onFocus={prepareSearch}
            onClick={event => setSearchSource(event.detail ? 'icon' : 'keyboard')}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
              <circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m15.7 15.7 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <div ref={languages} data-no-translate style={{ position: "relative" }}>
            <button
              type="button"
              className="fs header-language-trigger"
              aria-label={currentLang === 'pt' ? 'PT · Escolher idioma' : 'EN · Choose language'}
              aria-expanded={langOpen}
              onClick={() => setLangOpen(!langOpen)}
            >
              {currentLang.toUpperCase()} <Chevron />
            </button>
            {langOpen && (
              <div className="header-language-popover" role="group" aria-label={currentLang === 'pt' ? 'Idiomas' : 'Languages'} style={{ position: "absolute", top: "100%", right: 0, marginTop: 8, background: "var(--cream)", border: "1px solid var(--mid-grey)", padding: "8px 0", minWidth: 80, boxShadow: "0 8px 24px rgba(0,0,0,.08)" }}>
                {[["en", "English"], ["pt", "Português"]].map(([lang, name]) => (
                  <button key={lang} type="button" lang={lang} aria-pressed={currentLang === lang} className="fs header-language" onClick={() => changeLanguage(lang)}>{name}</button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onOpenMenu} className="nav-burger" aria-label={currentLang === 'pt' ? 'Abrir menu' : 'Open menu'} aria-haspopup="dialog" style={{
            background: "none", border: "none", cursor: "pointer", padding: 0,
            width: 44, height: 44,
            color: overHero ? "var(--white)" : "var(--text-dark)",
            display: "none", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", gap: "5px",
          }}>
            <div style={{ width: 24, height: 1.5, background: "currentColor" }} />
            <div style={{ width: 18, height: 1.5, background: "currentColor" }} />
          </button>
        </div>
      </div>
    </header>
    {searchOpen && (
      <PageErrorBoundary fallback={<SearchFailed pt={currentLang === 'pt'} onClose={closeFailedSearch} />}>
        <Suspense fallback={<div className="site-search-loading" role="status">Loading search…</div>}>
          <SearchPanel open={searchOpen} onClose={closeSearch}
            trigger={searchSource === 'shortcut' ? null : searchTrigger}
            fromIcon={searchSource === 'icon'} />
        </Suspense>
      </PageErrorBoundary>
    )}
    </>
  )
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 12 12" fill="none">
      <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchFailed({ pt, onClose }) {
  return (
    <div className="site-search-failed fs" data-no-translate onKeyDown={event => event.key === 'Escape' && onClose()}>
      <p role="alert">{pt ? 'Não foi possível abrir a pesquisa.' : 'The search could not be opened.'}</p>
      <button type="button" className="cb cg" autoFocus onClick={() => window.location.reload()}>{pt ? 'Recarregar a página' : 'Reload the page'}</button>
      <button type="button" className="cb co" onClick={onClose}>{pt ? 'Fechar' : 'Close'}</button>
    </div>
  )
}
