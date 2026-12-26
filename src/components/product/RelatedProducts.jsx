import { passFocus } from '../../utils/passFocus'
import LocalizedLink from '../LocalizedLink'
import PictureLabel from '../PictureLabel'
import ProductBrand from '../ProductBrand'
import StudioImage from '../StudioImage'
import { productSrcSet } from '../../utils/imageVariants'
import { kitchenWidth } from '../../utils/kitchenWidth'
import { productCollectionLabel } from '../../utils/productLabels'
import { productThumbnail } from '../../utils/productThumbnail'
import { productTitle } from '../../utils/productPage'

function RelatedCard({ item, pt }) {
  const photo = productThumbnail(item)
  const isKitchen = item.category === 'kitchen'
  return <LocalizedLink to={item.route || '/product/' + item.id} state={{ product: item }}
    className={`related-link rd-product-card ${isKitchen ? 'kitchen-product' : ''}`}
    data-no-translate
  >
    <div className="rd-product-media">
      <StudioImage src={photo} srcSet={productSrcSet(photo)} sizes={isKitchen ? '(max-width: 1240px) 132px, calc(15vw - 48px)' : '(max-width: 1240px) 180px, 15vw'} alt="" loading="lazy" decoding="async" />
    </div>
    <div className="rd-product-info">
      <span className="sr-only">{pt ? 'Ver ' : 'View '}</span><h3 className="ff" data-no-translate>{productTitle(item, pt)}</h3>
      <div aria-hidden="true" className={`rd-product-meta fs ${isKitchen ? 'kitchen-product-meta' : ''}`}>
        <span data-no-translate><ProductBrand product={item} pt={pt} before={kitchenWidth(item, pt) || productCollectionLabel(item, pt)} /></span>
      </div>
      <PictureLabel image={photo} pt={pt} />
    </div>
  </LocalizedLink>
}

export default function RelatedProducts({ title, items, features, feature, pt, onFeature, allPath }) {
  return <section className="rd-section alt" aria-labelledby="related-products-heading">
    <div className="rd-section-head">
      <div>
        <h2 id="related-products-heading" className="ff">{title}</h2>
      </div>
      <LocalizedLink className="rd-back-link" to={allPath}>View all</LocalizedLink>
    </div>
    {features.length > 0 && (
      <div className="rd-related-filters" role="group" aria-label={pt ? 'Filtrar recomendações por característica' : 'Filter recommendations by feature'}>
        <span className="rd-related-filters-label fs">{pt ? 'Explorar por' : 'Explore by'}</span>
        {features.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`rd-filter-chip ${feature === key ? 'active' : ''}`}
            aria-pressed={feature === key}
            onClick={() => onFeature(feature === key ? null : key)}
          >
            {label}
          </button>
        ))}
        {feature && (
          <button type="button" className="rd-related-clear fs" onClick={event => { passFocus(event, '.rd-related-filters', 'button'); onFeature(null) }}>
            {pt ? 'Limpar' : 'Clear'}
          </button>
        )}
      </div>
    )}
    <div className="rd-horizontal-scroll">
      {items.map(item => <RelatedCard key={item.id} item={item} pt={pt} />)}
    </div>
    {items.length === 0 && (
      <p className="rd-related-empty fs">
        {pt ? 'Não encontrámos recomendações com esta característica.' : 'No recommendations match this feature.'}
      </p>
    )}
  </section>
}
