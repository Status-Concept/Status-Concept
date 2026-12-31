import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { askForPortugueseAgain } from '../hooks/usePortuguese'
import { withLang } from '../utils/language'

/** The change to Portuguese failed: the address goes back to the English page that is still on screen, and says why. */
export default function PortugueseMissing() {
  const { pathname, search, hash, state } = useLocation()
  const navigate = useNavigate()
  const { showToast } = useToast()
  useEffect(() => {
    askForPortugueseAgain()
    showToast('Não foi possível carregar o português. Veja a ligação e tente de novo. / Portuguese could not be loaded. Check your connection and try again.', 'error', 'portuguese')
    navigate(withLang(pathname + search + hash, 'en'), { replace: true, state: { ...state, keepPlace: true } })
    // Once: the address it leaves is the one that failed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}
