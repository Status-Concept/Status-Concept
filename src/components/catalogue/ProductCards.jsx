import AmbientPhoto from '../AmbientPhoto'
import LocalizedLink from '../LocalizedLink'
import NoImagePlaceholder from '../NoImagePlaceholder'
import PhotoViewer from '../PhotoViewer'
import ProductBrand from '../ProductBrand'
import StudioImage from '../StudioImage'
import FavoriteButton from '../../FavoriteButton'
import { brandsOf } from '../../data/furnitureBrands'
import { listTexts } from '../../data/listTexts'
import { shortTexts } from '../../data/productTexts'
import { cardSelection, earlierCardId } from '../../utils/cardSelection'
import { productSrcSet } from '../../utils/imageVariants'
import { kitchenWidth } from '../../utils/kitchenWidth'
import { portuguese } from '../../utils/portuguese'
import { ambientPhoto, isIllustrated, isSet, isSicilySetCard, productBrandLabel, productHasImage, titleOf } from '../../utils/productList'
import { productRoute } from '../../utils/productLinks'
import { productThumbnail } from '../../utils/productThumbnail'
import { seatsText } from '../../utils/seatsText'

const illustrationLabel = pt => (pt ? 'Ilustração IA' : 'AI illustration')
const setLabel = pt => (pt ? 'Conjunto' : 'Set')

function kindLabel(product, pt) {
  if (isIllustrated(product)) return illustrationLabel(pt)
  if (isSet(product)) return setLabel(pt)
  return product.publishedCorrection ? illustrationLabel(pt) : ''
}

// The line under the name: what kind of card it is and the brand. Without either, a search says the category.
function CardLabel({ product, showBrand, pt, className }) {
  const kind = kindLabel(product, pt)
  const branded = brandsOf(product).length > 0
  if (!kind && !branded && !showBrand && !product.supplier) return null
  return <span className={className}>{kind || branded ? <ProductBrand product={product} pt={pt} before={kind} /> : productBrandLabel(product)}</span>
}

const Heart = ({ product, pt, ...props }) => <FavoriteButton product={cardSelection(product, pt)} earlierId={earlierCardId(product)} {...props} />

const Name = ({ product, pt }) => <h2 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={productRoute(product)} state={{ product }}>{titleOf(product, pt)}</LocalizedLink></h2>

const Width = ({ product, pt }) => {
  const width = kitchenWidth(product, pt)
  return width && <p className="rd-product-width fs" data-no-translate>{width}</p>
}

const Seats = ({ product, pt }) => (product.seats ? <p className="rd-product-width fs" data-no-translate>{seatsText(product.seats, pt)}</p> : null)

// What the list says of a piece: a text of its own, or the first sentence of the one on its page.
const firstSentence = text => text?.match(/^.*?[.!?](?=\s|$)/)?.[0] || text
function Sentence({ product, pt }) {
  const text = listTexts[product.id]?.[pt ? 1 : 0] || (pt && portuguese().ptTaglines[product.id]) || firstSentence((product.copy || shortTexts[product.id])?.[pt ? 1 : 0]) || product.desc
  return text ? <p className="rd-lede fs">{text}</p> : null
}

function Card({ product, index, sizes, showBrand, pt, onPreview }) {
  const hasImage = productHasImage(product)
  const thumbnail = productThumbnail(product)
  const ambient = hasImage ? ambientPhoto(product) : undefined
  const showsAmbient = ambient && ambient !== thumbnail
  const first = index < 4
  return (
    <article className="rd-product-card studio-product product-white-card">
      <div className="rd-product-media">
        <Heart product={product} pt={pt} size={16} style={{ position: 'absolute', top: 12, right: 12 }} />
        {hasImage
          ? <StudioImage src={thumbnail} srcSet={productSrcSet(thumbnail)} whiteCanvas={isSicilySetCard(product)} sizes={sizes} alt="" loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} decoding="async" />
          : <NoImagePlaceholder />}
        {showsAmbient && <AmbientPhoto src={ambient} sizes={sizes} />}
        {hasImage && <button className="quick-look" type="button" aria-haspopup="dialog"
          aria-label={(pt ? 'Vista rápida: ' : 'Quick view: ') + titleOf(product, pt)}
          onClick={() => onPreview(product.id)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>
          </svg>
        </button>}
      </div>
      <div className="rd-product-info">
        <CardLabel product={product} showBrand={showBrand} pt={pt} className="rd-product-cat fs" />
        <Name product={product} pt={pt} />
        <Width product={product} pt={pt} />
        <Seats product={product} pt={pt} />
      </div>
    </article>
  )
}

/** `compact` is a collection of a few pieces; two of them share the row, on phones too. */
export function ProductGrid({ products, compact, showBrand, pt, onPreview }) {
  const pair = compact && products.length === 2
  // Phones show two columns, except for a collection of two pieces.
  const sizes = `(max-width: 760px) ${pair ? '90vw' : 'calc(50vw - 24px)'}, ` + (compact ? '50vw' : '(max-width: 1100px) 50vw, 33vw')
  return <div className={`rd-product-grid editorial${pair ? ' collection-pair' : ''}`}>
    {products.map((product, index) => <Card key={product.id || product.name} product={product} index={index} sizes={sizes} showBrand={showBrand} pt={pt} onPreview={onPreview} />)}
  </div>
}

export function ProductRows({ products, pt }) {
  return <div className="rd-product-list">
    {products.map(product => (
      <article key={product.id || product.name} className="rd-product-row studio-product product-white-card">
        {productHasImage(product)
          ? <StudioImage src={productThumbnail(product)} srcSet={productSrcSet(productThumbnail(product))} whiteCanvas={isSicilySetCard(product)} sizes="(max-width: 760px) calc(100vw - 48px), 220px" alt="" loading="lazy" decoding="async" />
          : <NoImagePlaceholder list />}
        <div>
          <CardLabel product={product} showBrand pt={pt} className="rd-kicker fs" />
          <Name product={product} pt={pt} />
          <Width product={product} pt={pt} />
          <Seats product={product} pt={pt} />
          <Sentence product={product} pt={pt} />
        </div>
        <Heart product={product} pt={pt} size={16} style={{ position: 'relative' }} />
      </article>
    ))}
  </div>
}

/** One product of the list opened large, with the arrows going through the others. */
export function QuickView({ products, openId, pt, onOpen }) {
  const items = openId ? products.filter(productHasImage) : []
  const index = items.findIndex(item => item.id === openId)
  const product = items[index]
  if (!product) return null
  const title = titleOf(product, pt)
  return <PhotoViewer products pt={pt} index={index} count={items.length}
    label={title} onSelect={next => onOpen(items[next].id)} onClose={() => onOpen(null)}
    caption={<>
      <div className="viewer-name" aria-live="polite">
        {(isIllustrated(product) || product.publishedCorrection) && <small>{kindLabel(product, pt)}</small>}
        {title}
      </div>
      <div className="viewer-actions">
        <Heart product={product} pt={pt} size={18} />
        <LocalizedLink className="viewer-link" to={productRoute(product)} state={{ product }}>
          {pt ? 'Ver produto' : 'View product'}
        </LocalizedLink>
      </div>
    </>}>
    <StudioImage key={product.id} src={productThumbnail(product)} whiteCanvas={isSicilySetCard(product)} alt={title} />
  </PhotoViewer>
}
