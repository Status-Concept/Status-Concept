import { getLangFromPath } from '../utils/language'
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export const ToastContext = createContext(null)

/** `solved`: what no longer needs its warning, as { portuguese: true } once the page is in Portuguese. */
export function ToastProvider({ children, solved = {} }) {
  const [last, setToast] = useState(null)
  const timerRef = useRef(null)
  const toast = last && !solved[last.about] ? last : null

  const showToast = useCallback((message, type = 'success', about) => {
    setToast({ message, type, about })
    window.clearTimeout(timerRef.current)
    // A warning stays until it is closed: it can say that the list was not saved.
    if (type !== 'error') timerRef.current = window.setTimeout(() => setToast(null), 4200)
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite">{toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`} role={toast.type === 'error' ? 'alert' : 'status'}>
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label={getLangFromPath(window.location.pathname) === 'pt' ? 'Fechar' : 'Close'}>×</button>
        </div>
      )}</div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
