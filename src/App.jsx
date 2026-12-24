import { lazy, Suspense } from 'react'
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
import PageLoading from './components/PageLoading'
import ProtectedRoute from './components/ProtectedRoute'
import { SITE_FEATURES } from './config/sitePhase'
import { CATEGORY_SLUGS } from './utils/categoryPaths'

// Route-level code splitting: only the homepage ships in the entry chunk.
const Terrace = lazy(() => import('./pages/status-concept-favorites'))
const Products = lazy(() => import('./pages/status-concept-products'))
const Images = lazy(() => import('./pages/status-concept-images'))
const FabricLibrary = lazy(() => import('./pages/fabric-library'))
const ColourPreview = import.meta.env.DEV ? lazy(() => import('./dev/colour-preview/ColourPreview')) : null
const ProductDetail = lazy(() => import('./pages/status-concept-product-detail'))
const Glatz = lazy(() => import('./pages/status-concept-glatz'))
const Projects = lazy(() => import('./pages/status-concept-projects'))
const AfterCare = lazy(() => import('./pages/status-concept-aftercare'))
const About = lazy(() => import('./pages/status-concept-about'))
const Contact = lazy(() => import('./pages/status-concept-contact'))
const Legal = lazy(() => import('./pages/status-concept-legal'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const ClientLayout = lazy(() => import('./pages/client/ClientLayout'))
const ClientDashboard = lazy(() => import('./pages/client/ClientDashboard'))
const ClientProfile = lazy(() => import('./pages/client/ClientProfile'))
const ClientFavorites = lazy(() => import('./pages/client/ClientFavorites'))
const FuturePhase = lazy(() => import('./pages/FuturePhase'))
const NotFound = lazy(() => import('./pages/NotFound'))
const DraftCataloguePage = import.meta.env.DEV
  ? lazy(() => import('./dev/catalog-draft/DraftCataloguePage'))
  : null
const DraftProductPage = import.meta.env.DEV
  ? lazy(() => import('./dev/catalog-draft/DraftProductPage'))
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
  const { pathname } = useLocation()
  return (
    <AuthProvider>
      <FavoritesProvider>
        <ToastProvider>
          <ScrollToTop />
          <RouteMetadata />
          <TranslationLayer />
          <ConsentNotice />
          <PageErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoading />}>
              <Routes>
                {routesFor()}
                {routesFor('/en')}
                {routesFor('/pt')}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </PageErrorBoundary>
        </ToastProvider>
      </FavoritesProvider>
    </AuthProvider>
  )
}

export default App
