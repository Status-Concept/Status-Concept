import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getLangFromPath, withLang } from '../utils/language'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()
  const lang = getLangFromPath(location.pathname)

  if (loading) {
    return (
      <div className="account-shell account-loading">
        <div className="loader" />
        <p className="fs" data-no-translate>{lang === 'pt' ? 'A carregar a sessão…' : 'Loading your account…'}</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={withLang('/login', lang)} replace state={{ from: location }} />
  }

  return children
}
