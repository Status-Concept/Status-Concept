import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { accountError } from '../../utils/accountError'
import { getLangFromPath, withLang } from '../../utils/language'
import '../../styles/account.css'

export default function ClientLayout() {
  const navigate = useNavigate()
  const lang = getLangFromPath(useLocation().pathname)
  const pt = lang === 'pt'
  const { profile, user, logout } = useAuth()
  const { showToast } = useToast()

  const handleLogout = async () => {
    try {
      await logout()
      showToast(pt ? 'Sessão terminada.' : 'You are signed out.')
      navigate(withLang('/', lang))
    } catch (error) {
      showToast(accountError(error, pt, ['We could not sign you out. Try again.', 'Não foi possível terminar a sessão. Tente novamente.']), 'error')
    }
  }

  return (
    <Layout>
    <main className="account-shell" data-no-translate>
      <aside className="account-sidebar">
        <div>
          <span className="fs sl">{pt ? 'Área de cliente' : 'Client area'}</span>
          <h1 className="ff">{profile?.name || user?.email}</h1>
        </div>
        <nav className="account-nav fs" aria-label={pt ? 'Área de cliente' : 'Client area'}>
          <NavLink to={withLang('/cliente', lang)} end>{pt ? 'Resumo' : 'Overview'}</NavLink>
          <NavLink to={withLang('/cliente/perfil', lang)}>{pt ? 'Perfil' : 'Profile'}</NavLink>
          <NavLink to={withLang('/cliente/favoritos', lang)}>{pt ? 'Favoritos' : 'Favourites'}</NavLink>
        </nav>
        <button type="button" className="account-logout fs" onClick={handleLogout}>{pt ? 'Terminar sessão' : 'Sign out'}</button>
      </aside>
      <section className="account-content">
        <Outlet />
      </section>
    </main>
    </Layout>
  )
}
