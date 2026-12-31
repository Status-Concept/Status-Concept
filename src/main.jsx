import { StrictMode, Suspense } from 'react'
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
import { getLangFromPath, rememberedAddress } from './utils/language.js'
import { lazyPage } from './utils/lazyPage.js'
import { loadPortuguese } from './utils/portuguese.js'

const legacyTarget = legacyUrlTarget(window.location.href)
if (legacyTarget) window.history.replaceState(window.history.state, '', legacyTarget)
const chosenLanguage = rememberedAddress(window.location)
if (chosenLanguage) window.history.replaceState(window.history.state, '', chosenLanguage)

// A page in Portuguese asks for its texts together with the site, not after it. If only they fail, the site still
// opens: src/hooks/usePortuguese.js asks once more and then stays in English, saying why.
const pageTexts = () => getLangFromPath(window.location.pathname) === 'pt' && loadPortuguese().catch(() => {})
const App = lazyPage(() => Promise.all([import('./App.jsx'), pageTexts()]).then(([app]) => app))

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
