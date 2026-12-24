import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Outfit is served by the site itself, so no visitor address goes to a font service.
import '@fontsource/outfit/latin-200.css'
import '@fontsource/outfit/latin-300.css'
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-500.css'
import '@fontsource/outfit/latin-600.css'
import './index.css'
import './styles/statvs-editorial.css'
import './styles/terrace.css'
import './styles/browse.css'
import './styles/finishes.css'
import DevelopmentGate from './components/DevelopmentGate.jsx'
import PageErrorBoundary from './components/PageErrorBoundary.jsx'
import PageLoading from './components/PageLoading.jsx'
import { legacyUrlTarget } from './utils/legacyUrl.js'
import { reloadOnce } from './utils/reloadOnce.js'

const legacyTarget = legacyUrlTarget(window.location.href)
if (legacyTarget) window.history.replaceState(window.history.state, '', legacyTarget)

window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault()
})

const App = lazy(() => import('./App.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DevelopmentGate>
      <BrowserRouter>
        <PageErrorBoundary>
          <Suspense fallback={<PageLoading />}><App /></Suspense>
        </PageErrorBoundary>
      </BrowserRouter>
    </DevelopmentGate>
  </StrictMode>,
)
