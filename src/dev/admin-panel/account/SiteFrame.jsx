import { useCallback, useEffect, useState } from 'react'
import { MemoryRouter, UNSAFE_LocationContext as LocationContext, UNSAFE_RouteContext as RouteContext, useLocation, useNavigate } from 'react-router-dom'
import Header from '../../../components/Header'
import MobileMenu from '../../../components/MobileMenu'
import Footer from '../../../components/Footer'
import TranslationLayer from '../../../components/TranslationLayer'
import { AuthProvider } from '../../../context/AuthContext'
import { ToastProvider } from '../../../context/ToastContext'
import { FavoritesProvider } from '../../../FavoritesContext'
import { hasPortuguese, loadPortuguese } from '../../../utils/portuguese'
import siteRules from './site.css?inline'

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
  const navigate = useNavigate()
  useEffect(() => {
    if (pathname === HERE) return
    if (!pathname.includes('/favorites')) return window.location.assign(pathname === '/en/conta' ? '/en/' : pathname + search)
    // Whoever is in the account has the saved pieces here.
    window.location.hash = '/conta/terraco'
    navigate(HERE, { replace: true })
  }, [pathname, search, navigate])
  return null
}

export function SiteTop() {
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => setMenu(false), [])
  const [texts, setTexts] = useState(hasPortuguese)
  useEffect(() => { loadPortuguese().catch(error => console.error('The Portuguese texts failed to load', error)).then(() => setTexts(true)) }, [])
  return (
    <div className="ac-site">
      {/* The rules of the site leave with the account: the team's panel keeps its own look. */}
      <style>{siteRules}</style>
      <Site>{texts && <><TranslationLayer /><Header onOpenMenu={() => setMenu(true)} /><MobileMenu open={menu} onClose={close} /></>}</Site>
    </div>
  )
}

export const SiteEnd = () => <div className="ac-site"><Site><Footer /></Site></div>
