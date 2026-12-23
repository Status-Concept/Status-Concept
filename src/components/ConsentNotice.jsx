import { useState } from 'react'
import LocalizedLink from './LocalizedLink'
import { readPreference, savePreference } from '../utils/browserStorage'

// Any earlier answer counts as read, so nobody sees the notice again.
const CONSENT_KEY = 'cookie_consent'

export default function ConsentNotice() {
  const [visible, setVisible] = useState(() => !readPreference(CONSENT_KEY))

  const acknowledge = () => {
    savePreference(CONSENT_KEY, 'acknowledged')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <section className="cookie-banner" aria-label="Privacidade e cookies">
      <div>
        <span className="fs">Privacidade e cookies</span>
        <p className="fs">
          Este site guarda no seu navegador apenas o necessário para funcionar, como os produtos que escolhe guardar. Não usamos cookies de publicidade nem de análise.
          <LocalizedLink to="/privacidade"> Política de privacidade</LocalizedLink>
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="cb cg" style={{ gridColumn: '1 / -1' }} onClick={acknowledge}>Percebi</button>
      </div>
    </section>
  )
}
