import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/outfit/latin-200.css'
import '@fontsource/outfit/latin-300.css'
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-500.css'
import '../../styles/tokens.css'
import './panel.css'
import './panel-pages.css'
import './account-pages.css'
import Panel from './Panel'

createRoot(document.getElementById('panel')).render(
  <StrictMode>
    <HashRouter><Panel /></HashRouter>
  </StrictMode>,
)
