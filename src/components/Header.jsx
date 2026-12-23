import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getLangFromPath, stripLangFromPath, withLang } from '../utils/language'
import LocalizedLink from './LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { PRODUCT_MENU } from '../data/productMenu'
import { isListingPath } from '../utils/categoryPaths'
import BrandLogo from './BrandLogo'
import { SITE_FEATURES } from '../config/sitePhase'
import PageErrorBoundary from './PageErrorBoundary'

// A failed file is remembered by `lazy`, so each new try needs its own.
const searchPanel = () => lazy(() => import('./SearchPanel'))

export default function Header({ onOpenMenu, overlayOnHome }) {
  const { favorites } = useFavorites()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, profile, user } = useAuth()
  const firstName = (profile?.name || user?.email || "").split(/[\s@]/)[0]
  const [langOpen, setLangOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [SearchPanel, setSearchPanel] = useState(searchPanel)
  const searchTrigger = useRef(null)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeFailedSearch = () => {
    setSearchOpen(false)
    setSearchPanel(searchPanel())
    searchTrigger.current?.focus()
  }
  const [atTop, setAtTop] = useState(true)
  const overHero = overlayOnHome && atTop
  const [activeCategory, setActiveCategory] = useState(null)
  const closeProducts = () => {
    setProductsOpen(false)
    setActiveCategory(null)
  }
  const inProducts = isListingPath(stripLangFromPath(location.pathname))
  const inSets = inProducts && new URLSearchParams(location.search).get('browse') === 'collections'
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
      // Behind an enlarged photograph the search would open unseen.
      if (document.querySelector('dialog[open]')) return
      setSearchOpen(true)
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
    // The same page in another language takes the place of this one, so Back goes to the page before.
    navigate(withLang(`${stripLangFromPath(location.pathname)}${location.search}${location.hash}`, lang), { replace: true, state: location.state })
    setLangOpen(false)
  }

  return (
    <>
    <header className={overHero ? "site-nav header-over-hero" : "site-nav"}>
      <div className="header-main">
        <LocalizedLink to="/" aria-label="STATVS home" className="brand-logo-link brand-logo-link--header">
          <BrandLogo variant={overHero ? "footer" : "default"} className="brand-logo--header" alt="" fetchPriority="high" />
        </LocalizedLink>
        <nav className="fs nav-desktop">
          <div
            className="nav-products"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={closeProducts}
            onFocus={() => setProductsOpen(true)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeProducts() }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.querySelector(".nl").focus()
                closeProducts()
              }
            }}
          >
            <LocalizedLink
              className="nl"
              aria-current={inProducts && !inSets ? "page" : undefined}
              aria-expanded={productsOpen}
              to="/products"
              onClick={closeProducts}
            >
              Products
              <Chevron />
            </LocalizedLink>
            {productsOpen && (
              <div className="catalogue-flyout">
                <div className="header-products-popover">
                  {PRODUCT_MENU.map(category => {
                    const hasItems = category.items.length > 0
                    const expanded = hasItems && activeCategory === category.key
                    return (
                      <div key={category.key} onMouseEnter={() => setActiveCategory(category.key)}>
                        <LocalizedLink className="menu-category" to={category.to}
                          aria-expanded={hasItems ? expanded : undefined}
                          onFocus={() => setActiveCategory(category.key)} onClick={closeProducts}>
                          <span>{category.label}</span>
                          {hasItems && <span aria-hidden="true">›</span>}
                        </LocalizedLink>
                        {expanded && (
                          <div className="menu-subcategories">
                            {category.items.map(item => (
                              <LocalizedLink key={item.to} to={item.to} onClick={closeProducts}>{item.name}</LocalizedLink>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
          {[["Collections", "/products?cat=lounge&browse=collections"], ["Materials", "/fabric-library"], [currentLang === "pt" ? "Inspiração" : "Inspiration", "/images"], ["Showrooms", "/about"], ["Contact", "/contact"]].map(([label, path]) => (
            <LocalizedLink key={label} className="nl" aria-current={(label === "Collections" ? inSets : stripLangFromPath(location.pathname) === path) ? "page" : undefined} to={path}>{label}</LocalizedLink>
          ))}
        </nav>
        <div className="header-actions">
          {SITE_FEATURES.accounts && <LocalizedLink to={isAuthenticated ? "/cliente" : "/login"}>{isAuthenticated ? firstName : "Login"}</LocalizedLink>}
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
            onClick={() => setSearchOpen(true)}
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
                {["EN", "PT"].map(l => (
                  <button key={l} type="button" aria-pressed={currentLang === l.toLowerCase()} className="fs" style={{ display: 'block', width: '100%', padding: "8px 16px", border: 0, background: 'transparent', textAlign: 'left', fontSize: "11px", letterSpacing: "2px", cursor: "pointer", color: "var(--text-body)", transition: "color .2s" }}
                    onClick={() => changeLanguage(l.toLowerCase())}
                    onMouseEnter={e => e.currentTarget.style.color = "var(--accent)"}
                    onMouseLeave={e => e.currentTarget.style.color = "var(--text-body)"}
                  >{l}</button>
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
        <Suspense fallback={<div className="site-search-loading" role="status">Loading search</div>}>
          <SearchPanel open={searchOpen} onClose={closeSearch} />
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
