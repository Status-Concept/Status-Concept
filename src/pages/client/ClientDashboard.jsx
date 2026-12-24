import { useLocation } from 'react-router-dom'
import LocalizedLink from '../../components/LocalizedLink'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../FavoritesContext'
import { getLangFromPath } from '../../utils/language'

export default function ClientDashboard() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const { profile, user } = useAuth()
  const { favorites } = useFavorites()

  return (
    <div className="account-panel">
      <span className="fs sl">{pt ? 'Resumo' : 'Overview'}</span>
      <h2 className="ff">{pt ? 'Olá' : 'Hello'}, {profile?.name || user?.email}</h2>
      <p className="fs account-copy">{pt ? 'Aqui encontra os seus favoritos e os seus dados pessoais.' : 'Here you find your favourites and your personal details.'}</p>

      <div className="account-stats">
        <article>
          <span className="fs">{pt ? 'Favoritos guardados' : 'Saved favourites'}</span>
          <strong className="ff">{favorites.length}</strong>
          <LocalizedLink to="/cliente/favoritos">{pt ? 'Ver favoritos' : 'View favourites'}</LocalizedLink>
        </article>
        <article>
          <span className="fs">{pt ? 'Perfil' : 'Profile'}</span>
          <strong className="ff">{profile?.phone ? (pt ? 'Completo' : 'Complete') : (pt ? 'Falta o telefone' : 'No phone yet')}</strong>
          <LocalizedLink to="/cliente/perfil">{pt ? 'Editar dados' : 'Edit details'}</LocalizedLink>
        </article>
      </div>
    </div>
  )
}
