import { useLocation } from 'react-router-dom'
import LocalizedLink from '../../components/LocalizedLink'
import FavoriteButton from '../../FavoriteButton'
import { useFavorites } from '../../FavoritesContext'
import { getLangFromPath } from '../../utils/language'
import { currentPhoto, inLanguage, selectionDetails } from '../../utils/terrace'

export default function ClientFavorites() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const { favorites, clearFavorites } = useFavorites()

  return (
    <div className="account-panel">
      <span className="fs sl">{pt ? 'Favoritos' : 'Favourites'}</span>
      <div className="account-heading-row">
        <div>
          <h2 className="ff">{pt ? 'Os seus favoritos' : 'Your favourites'}</h2>
          <p className="fs account-copy">{pt ? 'Os seus favoritos ficam guardados na sua conta quando tem a sessão iniciada.' : 'Your favourites are kept in your account while you are signed in.'}</p>
        </div>
        {favorites.length > 0 && (
          <button type="button" className="account-clear fs" onClick={clearFavorites}>{pt ? 'Limpar todos' : 'Clear all'}</button>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="account-empty">
          <h3 className="ff">{pt ? 'Ainda não guardou nenhum produto' : 'You have not saved any product yet'}</h3>
          <p className="fs">{pt ? 'Toque no coração de um produto para o guardar aqui.' : 'Tap the heart on a product to keep it here.'}</p>
          <LocalizedLink className="cb cd" to="/products">{pt ? 'Ver produtos' : 'View products'}</LocalizedLink>
        </div>
      ) : (
        <div className="account-favorites-grid">
          {favorites.map((saved) => [saved, inLanguage(saved, pt)]).map(([saved, item]) => (
            <article key={item.id} className="account-favorite-card">
              <div>
                <img src={currentPhoto(item) || item.img || '/placeholder.svg'} alt={item.name || item.id} />
                <FavoriteButton product={saved} size={16} style={{ position: 'absolute', top: 12, right: 12 }} />
              </div>
              <h3 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={item.route || `/product/${item.id}`}>{item.name || item.id}</LocalizedLink></h3>
              <p className="fs" data-no-translate>{selectionDetails(item, pt, false) || item.collection || 'STATVS'}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

