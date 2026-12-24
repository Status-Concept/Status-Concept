import { useNavigate } from 'react-router-dom'
import Layout from '../Layout'
import LocalizedLink from '../LocalizedLink'
import RelatedProducts from './RelatedProducts'
import { publicSearchProducts } from '../../data/productCatalog'
import { useLocalizedNavigate } from '../../hooks/useLocalizedNavigate'
import { CATEGORY_SLUGS } from '../../utils/categoryPaths'
import { productTitle } from '../../utils/productPage'

/** An old link to a product we no longer offer: its name, and the pieces that look like it. */
export default function WithdrawnProduct({ product, pt }) {
  const navigate = useNavigate()
  const goTo = useLocalizedNavigate()
  const similar = product.similar.map(id => publicSearchProducts.find(item => item.id === id)).filter(Boolean)
  const all = CATEGORY_SLUGS[product.category] ? '/products?cat=' + product.category : '/products'
  return <Layout>
    <div className="rd-detail-topbar">
      <button type="button" className="rd-detail-back" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : goTo('/products'))}>
        <span aria-hidden="true">←</span>
        <span data-no-translate>{pt ? 'Voltar' : 'Back'}</span>
      </button>
    </div>
    <main>
      <div className="withdrawn-page" data-no-translate>
        <h1 className="rd-title ff">{productTitle(product, pt)}</h1>
        <div className="withdrawn-product">
          <strong>{pt ? 'Já não faz parte da coleção' : 'No longer in the collection'}</strong>
          <p>{similar.length
            ? (pt ? 'Veja em baixo as peças parecidas, ou peça ajuda ao showroom para escolher outra.' : 'See the similar pieces below, or ask the showroom to help you choose another.')
            : (pt ? 'Peça ajuda ao showroom para escolher outra.' : 'Ask the showroom to help you choose another.')}</p>
          <LocalizedLink className="statvs-text-link" to="/contact">{pt ? 'Falar com o showroom' : 'Contact the showroom'} <span aria-hidden="true">→</span></LocalizedLink>
          {!similar.length && <LocalizedLink className="statvs-text-link" to={all}>{pt ? 'Ver todas as peças' : 'See all pieces'} <span aria-hidden="true">→</span></LocalizedLink>}
        </div>
      </div>
      {similar.length > 0 && <RelatedProducts title="You may also like" items={similar} features={[]} pt={pt} allPath={all} />}
    </main>
  </Layout>
}
