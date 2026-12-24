import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import LocalizedLink from './LocalizedLink'
import { readPreference, savePreference } from '../utils/browserStorage'
import { getLangFromPath } from '../utils/language'

// Any earlier answer counts as read, so nobody sees the notice again.
const CONSENT_KEY = 'cookie_consent'

export default function ConsentNotice() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const [visible, setVisible] = useState(() => !readPreference(CONSENT_KEY))

  const acknowledge = () => {
    savePreference(CONSENT_KEY, 'acknowledged')
    setVisible(false)
    // The notice goes away with the button: the keyboard goes on from the start of the page.
    document.getElementById('main')?.focus({ preventScroll: true })
  }

  if (!visible) return null

  return (
    <section className="cookie-banner" data-no-translate aria-label={pt ? 'Privacidade e cookies' : 'Privacy and cookies'}>
      <div>
        <span className="fs">{pt ? 'Privacidade e cookies' : 'Privacy and cookies'}</span>
        <p className="fs">
          {pt
            ? 'Este site guarda no seu navegador apenas o necessário para funcionar, como os produtos que escolhe guardar. Não usamos cookies de publicidade nem de análise.'
            : "This site only stores in your browser what it needs to work, such as the products you choose to save. We do not use advertising or analytics cookies."}
          {' '}
          <LocalizedLink to="/privacidade">{pt ? 'Política de privacidade' : 'Privacy policy'}</LocalizedLink>
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="cb cg" style={{ gridColumn: '1 / -1' }} onClick={acknowledge}>{pt ? 'Percebi' : 'Got it'}</button>
      </div>
    </section>
  )
}
