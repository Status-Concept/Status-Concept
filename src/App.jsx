import { Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { FavoritesProvider } from './FavoritesContext'
import ConsentNotice from './components/ConsentNotice'
import TranslationLayer from './components/TranslationLayer'
import Homepage from './pages/status-concept-homepage'
import ScrollToTop from './ScrollToTop'
import RouteMetadata from './components/RouteMetadata'
import PageErrorBoundary from './components/PageErrorBoundary'
import OpeningEnd from './components/OpeningEnd'
import PageLoading from './components/PageLoading'
import PortugueseMissing from './components/PortugueseMissing'
import ProtectedRoute from './components/ProtectedRoute'
import { SITE_FEATURES } from './config/sitePhase'
import { usePortuguese } from './hooks/usePortuguese'
import { CATEGORY_SLUGS } from './utils/categoryPaths'
import { getLangFromPath, withLang } from './utils/language'
import { lazyPage } from './utils/lazyPage'

// Route-level code splitting: only the homepage ships in the entry chunk.
const Terrace = lazyPage(() => import('./pages/status-concept-favorites'))
const Products = lazyPage(() => import('./pages/status-concept-products'))
const Images = lazyPage(() => import('./pages/status-concept-images'))
const FabricLibrary = lazyPage(() => import('./pages/fabric-library'))
const ColourPreview = import.meta.env.DEV ? lazyPage(() => import('./dev/colour-preview/ColourPreview')) : null
const ProductDetail = lazyPage(() => import('./pages/status-concept-product-detail'))
const Glatz = lazyPage(() => import('./pages/status-concept-glatz'))
const Projects = lazyPage(() => import('./pages/status-concept-projects'))
const AfterCare = lazyPage(() => import('./pages/status-concept-aftercare'))
const About = lazyPage(() => import('./pages/status-concept-about'))
const Contact = lazyPage(() => import('./pages/status-concept-contact'))
const Legal = lazyPage(() => import('./pages/status-concept-legal'))
// The build leaves the code of the account pages out while accounts are off (scripts/pages-assets.mjs).
const Login = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/Login'))
const Register = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/Register'))
const ResetPassword = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/ResetPassword'))
const ClientLayout = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/client/ClientLayout'))
const ClientDashboard = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/client/ClientDashboard'))
const ClientProfile = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/client/ClientProfile'))
const ClientFavorites = import.meta.env.ACCOUNTS !== false && lazyPage(() => import('./pages/client/ClientFavorites'))
const FuturePhase = lazyPage(() => import('./pages/FuturePhase'))
const NotFound = lazyPage(() => import('./pages/NotFound'))
const DraftCataloguePage = import.meta.env.DEV
  ? lazyPage(() => import('./dev/catalog-draft/DraftCataloguePage'))
  : null
const DraftProductPage = import.meta.env.DEV
  ? lazyPage(() => import('./dev/catalog-draft/DraftProductPage'))
  : null

const routesFor = (prefix = '') => (
  <>
    {import.meta.env.DEV && DraftCataloguePage && DraftProductPage ? (
      <>
        <Route path={(prefix || '') + '/__dev/catalog-draft'} element={<DraftCataloguePage />} />
        <Route path={(prefix || '') + '/__dev/catalog-draft/:id'} element={<DraftProductPage />} />
      </>
    ) : null}
    <Route path={prefix || '/'} element={<Homepage />} />
    {SITE_FEATURES.products && ['', ...Object.values(CATEGORY_SLUGS)].map(slug =>
      <Route key={slug} path={`${prefix}/products/${slug}`} element={<Products />} />)}
    <Route path={`${prefix}/favorites`} element={<Terrace />} />
    <Route path={`${prefix}/images`} element={<Images />} />
    <Route path={`${prefix}/fabric-library`} element={<FabricLibrary />} />
    {ColourPreview && <Route path={`${prefix}/colour-preview`} element={<ColourPreview />} />}
    {SITE_FEATURES.products && <Route path={`${prefix}/product/:id`} element={<ProductDetail />} />}
    {SITE_FEATURES.products && <Route path={`${prefix}/glatz-parasols`} element={<Glatz />} />}
    {SITE_FEATURES.projects
      ? <Route path={`${prefix}/projects`} element={<Projects />} />
      : <Route path={`${prefix}/projects`} element={<FuturePhase />} />}
    {SITE_FEATURES.afterCare
      ? <Route path={`${prefix}/after-care`} element={<AfterCare />} />
      : <Route path={`${prefix}/after-care`} element={<FuturePhase />} />}
    {SITE_FEATURES.showrooms && <Route path={`${prefix}/about`} element={<About />} />}
    <Route path={`${prefix}/contact`} element={<Contact />} />
    <Route path={`${prefix}/login`} element={SITE_FEATURES.accounts ? <Login /> : <NotFound />} />
    <Route path={`${prefix}/register`} element={SITE_FEATURES.accounts ? <Register /> : <NotFound />} />
    <Route path={`${prefix}/registar`} element={SITE_FEATURES.accounts ? <Register /> : <NotFound />} />
    <Route path={`${prefix}/reset-password`} element={SITE_FEATURES.accounts ? <ResetPassword /> : <NotFound />} />
    {SITE_FEATURES.accounts && (
      <Route path={`${prefix}/cliente`} element={<ProtectedRoute><ClientLayout /></ProtectedRoute>}>
        <Route index element={<ClientDashboard />} />
        <Route path="perfil" element={<ClientProfile />} />
        <Route path="favoritos" element={<ClientFavorites />} />
      </Route>
    )}
    <Route path={`${prefix}/privacy`} element={<Legal doc="privacy" />} />
    <Route path={`${prefix}/privacidade`} element={<Legal doc="privacy" />} />
    <Route path={`${prefix}/cookies`} element={<Legal doc="cookies" />} />
    <Route path={`${prefix}/terms`} element={<Legal doc="terms" />} />
  </>
)

function App() {
  const location = useLocation()
  const { pathname } = location
  const pt = getLangFromPath(pathname) === 'pt'
  const hasTexts = usePortuguese(pt)
  return (
    <AuthProvider>
      <ToastProvider solved={{ portuguese: pt && hasTexts }}>
        <FavoritesProvider>
          <ScrollToTop />
          <RouteMetadata />
          <TranslationLayer />
          <ConsentNotice />
          <PageErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoading />}>
              <OpeningEnd />
              {!hasTexts && <PortugueseMissing />}
              <Routes location={hasTexts ? undefined : { ...location, pathname: withLang(pathname, 'en') }}>
                {routesFor()}
                {routesFor('/en')}
                {routesFor('/pt')}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </PageErrorBoundary>
        </FavoritesProvider>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
