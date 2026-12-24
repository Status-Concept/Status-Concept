import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import LocalizedLink from './LocalizedLink'
import { getLangFromPath, stripLangFromPath } from '../utils/language'
import { useBackToClose } from '../hooks/useBackToClose'
import { useInertPage } from '../hooks/useInertPage'
import { categoryFromPath, isListingPath } from '../utils/categoryPaths'
import { SITE_FEATURES } from '../config/sitePhase'
import { PRODUCT_MENU } from '../data/productMenu'

function MenuLinks({ close, pt }) {
  const [expanded, setExpanded] = useState(false)
  const { pathname, search } = useLocation()
  const page = stripLangFromPath(pathname).replace(/(.)\/$/, '$1')
  const inSets = isListingPath(page) && new URLSearchParams(search).get('browse') === 'collections'
  const here = open => open ? 'page' : undefined
  return <nav className="compact-menu" aria-label={pt ? 'Principal' : 'Main'}>
    <div>
      <LocalizedLink to="/products" aria-current={here(page === '/products' && !inSets)} onClick={close}>Products</LocalizedLink>
      <button type="button" aria-expanded={expanded} aria-controls="mobile-categories"
        aria-label={pt ? 'Categorias de produtos' : 'Product categories'} onClick={() => setExpanded(!expanded)}>
        {expanded ? '−' : '+'}
      </button>
    </div>
    <section id="mobile-categories" hidden={!expanded}>
      {PRODUCT_MENU.map(category => <LocalizedLink key={category.key} to={category.to} aria-current={here(!inSets && categoryFromPath(page) === category.key)} onClick={close}>{category.label}</LocalizedLink>)}
    </section>
    {[
      ["Collections", "/products?cat=lounge&browse=collections"],
      ["Materials", "/fabric-library"],
      [pt ? "Inspiração" : "Inspiration", "/images"],
      ["Showrooms", "/about"], ["Contact", "/contact"],
      [pt ? "O meu terraço" : "My Terrace", "/favorites"],
      ...(SITE_FEATURES.projects ? [["Plan your terrace", "/projects"]] : []),
      ...(SITE_FEATURES.afterCare ? [["Furniture care", "/after-care"]] : []),
    ].map(([label, path]) => <LocalizedLink key={path} to={path} aria-current={here(label === 'Collections' ? inSets : page === path)} onClick={close}>{label}</LocalizedLink>)}
    {SITE_FEATURES.accounts && <LocalizedLink data-no-translate to="/cliente" onClick={close}>{pt ? 'A minha conta' : 'My account'}</LocalizedLink>}
  </nav>
}

export default function MobileMenu({ open, onClose }) {
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const previousFocusRef = useRef(null)
  const location = useLocation()
  const isPortuguese = getLangFromPath(location.pathname) === 'pt'
  useBackToClose(open, onClose)
  useInertPage(open, panelRef)

  useEffect(() => {
    if (!open) return undefined
    previousFocusRef.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = [...panelRef.current.querySelectorAll('a[href], button:not([disabled])')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKeyDown)
      previousFocusRef.current?.focus?.()
    }
  }, [open, onClose])

  // Keep a closed modal out of both the tab order and accessibility tree.
  // Mounting only while open is more reliable than `inert` across browsers.
  if (!open) return null

  return (
    <>
      <div className="moo op" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} className="mo op" role="dialog" aria-modal="true" aria-label={isPortuguese ? 'Menu de navegação' : 'Navigation menu'}>
        <button type="button" ref={closeRef} onClick={onClose} aria-label={isPortuguese ? 'Fechar menu' : 'Close menu'} style={{position:"absolute",top:28,right:28,background:"none",border:"none",fontSize:28,cursor:"pointer",color:"var(--stone)",fontWeight:300}}>×</button>
        <MenuLinks close={onClose} pt={isPortuguese} />
      </div>
    </>
  )
}
