import { useCallback, useEffect, useState } from 'react'
import { MemoryRouter, UNSAFE_LocationContext as LocationContext, UNSAFE_RouteContext as RouteContext, useLocation } from 'react-router-dom'
import Header from '../../../components/Header'
import MobileMenu from '../../../components/MobileMenu'
import Footer from '../../../components/Footer'
import TranslationLayer from '../../../components/TranslationLayer'
import { AuthProvider } from '../../../context/AuthContext'
import { ToastProvider } from '../../../context/ToastContext'
import { FavoritesProvider } from '../../../FavoritesContext'
import { usePortuguese } from '../../../hooks/usePortuguese'
import './site.css'

const HERE = '/pt/conta'
const noRoute = { outlet: null, matches: [], isDataRoute: false }

/**
 * The site's own header and footer around the account. This page has addresses of its own (admin.html#/…), so they get
 * a router apart, and whatever they open is opened in the real site.
 */
function Site({ children }) {
  return (
    <LocationContext.Provider value={null}><RouteContext.Provider value={noRoute}>
      <MemoryRouter initialEntries={[HERE]}>
        <AuthProvider><ToastProvider><FavoritesProvider><Leave />{children}</FavoritesProvider></ToastProvider></AuthProvider>
      </MemoryRouter>
    </RouteContext.Provider></LocationContext.Provider>
  )
}

function Leave() {
  const { pathname, search } = useLocation()
  useEffect(() => { if (pathname !== HERE) window.location.assign(pathname + search) }, [pathname, search])
  return null
}

export function SiteTop() {
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => setMenu(false), [])
  const texts = usePortuguese(true)
  return (
    <div className="ac-site">
      <Site>{texts && <><TranslationLayer /><Header onOpenMenu={() => setMenu(true)} /><MobileMenu open={menu} onClose={close} /></>}</Site>
    </div>
  )
}

export const SiteEnd = () => <div className="ac-site"><Site><Footer /></Site></div>
