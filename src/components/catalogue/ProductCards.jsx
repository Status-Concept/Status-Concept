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
import { getProductFacets } from '../../data/productTaxonomy'
import { cardSelection } from '../../utils/cardSelection'
import { canChooseFabric, fabricVariants, openingFabric } from '../../utils/collectionFabrics'
import { productSrcSet } from '../../utils/imageVariants'
import { kitchenWidth } from '../../utils/kitchenWidth'
import { portuguese } from '../../utils/portuguese'
import { ambientPhoto, isSet, isSicilySetCard, productBrandLabel, productHasImage, titleOf } from '../../utils/productList'
import { productRoute } from '../../utils/productLinks'
import { productSlug } from '../../utils/productSlugs'
import { productThumbnail } from '../../utils/productThumbnail'
import { seatsText } from '../../utils/seatsText'
import { capacityOf } from '../../data/diningCapacity'
import { earlierSavedId } from '../../utils/terrace'

// The line under the name: what kind of card it is and the brand. Without either, a search says the category.
export function CardLabel({ product, showBrand, pt, className }) {
  const kind = isSet(product) ? (pt ? 'Conjunto' : 'Set') : ''
  const branded = brandsOf(product).length > 0
  if (!kind && !branded && !showBrand && !product.supplier) return null
  // Keep the kitchen range name identical to its link in the range picker.
  const kitchenRange = product.category === 'kitchen' && product.collectionName
  return <span className={className} data-no-translate={kitchenRange ? true : undefined}>
    {kind || branded
      ? <ProductBrand product={product} pt={pt} before={branded ? kind : [kind, product.supplier].filter(Boolean).join(' · ')} />
      : productBrandLabel(product)}
  </span>
}

export function Heart({ product, pt, variant, ...props }) {
  const opening = openingFabric(product)
  const selected = variant || (opening && fabricVariants(product).find(choice => choice.name === opening))
  const choice = cardSelection(product, pt, selected)
  const earlierId = product.diningSize ? earlierSavedId({ product }, choice.id)
    : !selected || opening === selected.name ? product.id : undefined
  return <FavoriteButton product={choice} earlierId={earlierId} {...props} />
}

// A filtered card and its matching piece inside a collection open on the same choices.
// The Sicily cover represents several modules and needs the visitor to pick one first.
function cardRoute(product) {
  if (isSicilySetCard(product)) return '/products?cat=lounge&collection=sicily'
  if (!canChooseFabric(product)) return productRoute(product)
  return '/products?' + new URLSearchParams({ cat: getProductFacets(product).category, piece: productSlug(product.id) })
}

function Name({ product, pt, cardTitle }) {
  const fullName = titleOf(product, pt)
  const shown = cardTitle?.(fullName, pt) || fullName
  // Who speaks to the computer says what the card shows, so the name that is read out has those words too.
  const spoken = fullName.toLowerCase().includes(shown.toLowerCase()) ? fullName : `${shown}: ${fullName}`
  return <h2 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={cardRoute(product)}
    aria-label={cardTitle ? spoken : undefined} state={{ product }}>{shown}</LocalizedLink></h2>
}

const Width = ({ product, pt }) => {
  const width = kitchenWidth(product, pt)
  return width && <p className="rd-product-width fs" data-no-translate>{width}</p>
}

function Seats({ product, pt }) {
  const chosen = product.diningSize
  if (chosen) return <p className="rd-product-width fs" data-no-translate>{chosen.length} cm · {seatsText(chosen.seats, pt)}</p>
  const sizes = capacityOf(product)
  const label = sizes.length > 1
    ? sizes.map(size => size.seats).join(' / ') + (pt ? ' lugares' : ' seats')
    : seatsText(sizes[0]?.seats, pt)
  return label && <p className="rd-product-width fs" data-no-translate>{label}</p>
}

// What the list says of a piece: a text of its own, or the first sentence of the one on its page.
const firstSentence = text => text?.match(/^.*?[.!?](?=\s|$)/)?.[0] || text
function Sentence({ product, pt }) {
  const text = listTexts[product.id]?.[pt ? 1 : 0] || (pt && portuguese().ptTaglines[product.id]) || firstSentence((product.copy || shortTexts[product.id])?.[pt ? 1 : 0]) || product.desc
  return text ? <p className="rd-lede fs">{text}</p> : null
}

function Card({ product, index, sizes, showBrand, pt, onPreview, kitchen }) {
  const hasImage = productHasImage(product)
  const thumbnail = productThumbnail(product)
  const ambient = hasImage ? ambientPhoto(product) : undefined
  const showsAmbient = ambient && ambient !== thumbnail
  const first = index < 4
  const ready = first || kitchen?.opening.has(product.id)
  return (
    <article className="rd-product-card studio-product product-white-card" data-reveal={kitchen ? 'photo' : ''} data-reveal-order={index % (kitchen ? 4 : 3)}>
      <div className="rd-product-media">
        <Heart product={product} pt={pt} size={16} style={{ position: 'absolute', top: 12, right: 12 }} />
        {hasImage
          ? <StudioImage src={thumbnail} srcSet={productSrcSet(thumbnail)} whiteCanvas={isSicilySetCard(product)} sizes={sizes} alt=""
              loading={ready ? 'eager' : 'lazy'} fetchPriority={kitchen ? undefined : first ? 'high' : 'auto'}
              decoding={kitchen && first ? 'sync' : 'async'} />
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
        <Name product={product} pt={pt} cardTitle={kitchen?.title} />
        <Width product={product} pt={pt} />
        <Seats product={product} pt={pt} />
      </div>
    </article>
  )
}

const pieceCount = ({ pieces }, pt) => (pt ? `${pieces.length} peças` : `${pieces.length} pieces`)

// A collection has one card, with its picture, its name and how many pieces are inside.
const CollectionLink = ({ collection, addressWith }) => <h2 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={addressWith({ collection: collection.key })}>{collection.name}</LocalizedLink></h2>

function CollectionCard({ collection, index, sizes, addressWith, pt }) {
  return (
    <article className="rd-product-card studio-product product-white-card" data-reveal="" data-reveal-order={index % 3}>
      <div className="rd-product-media">
        <StudioImage src={collection.image} srcSet={productSrcSet(collection.image)} sizes={sizes} alt="" loading={index < 4 ? 'eager' : 'lazy'} fetchPriority={index < 4 ? 'high' : 'auto'} decoding="async" />
        {collection.ambient && <AmbientPhoto src={collection.ambient} sizes={sizes} />}
      </div>
      <div className="rd-product-info">
        <CollectionLink collection={collection} addressWith={addressWith} />
        <p className="rd-product-width fs" data-no-translate>{pieceCount(collection, pt)}</p>
      </div>
    </article>
  )
}

/** The cards of a list. An entry with `pieces` is a collection joined in one card (see joinCollections). */
export function ProductGrid({ products, showBrand, addressWith, pt, onPreview, kitchen }) {
  // Phones show two columns.
  const sizes = kitchen?.sizes || (products.length === 1 ? '(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 50vw, 33vw'
    : '(max-width: 760px) calc(50vw - 24px), (max-width: 1100px) 50vw, 33vw')
  return <div className="rd-product-grid editorial">
    {products.map((entry, index) => (entry.pieces
      ? <CollectionCard key={entry.key} collection={entry} index={index} sizes={sizes} addressWith={addressWith} pt={pt} />
      : <Card key={entry.id || entry.name} product={entry} index={index} sizes={sizes} showBrand={showBrand} pt={pt} onPreview={onPreview} kitchen={kitchen} />))}
  </div>
}

/** A collection in the list view. */
const CollectionRow = ({ collection, addressWith, pt }) => (
  <article className="rd-product-row studio-product product-white-card" data-reveal="">
    <StudioImage src={collection.image} srcSet={productSrcSet(collection.image)} sizes="(max-width: 480px) calc(100vw - 48px), (max-width: 760px) 140px, 220px" alt="" loading="lazy" decoding="async" />
    <div>
      <CollectionLink collection={collection} addressWith={addressWith} />
      <p className="rd-product-width fs" data-no-translate>{pieceCount(collection, pt)}</p>
      <p className="rd-lede fs" data-no-translate>{collection.pieces.map(piece => titleOf(piece, pt)).join(', ')}</p>
    </div>
  </article>
)

export function ProductRows({ products, addressWith, pt }) {
  return <div className="rd-product-list">
    {products.map(product => (product.pieces ? <CollectionRow key={product.key} collection={product} addressWith={addressWith} pt={pt} /> : (
      <article key={product.id || product.name} className="rd-product-row studio-product product-white-card" data-reveal="">
        {productHasImage(product)
          ? <StudioImage src={productThumbnail(product)} srcSet={productSrcSet(productThumbnail(product))} whiteCanvas={isSicilySetCard(product)} sizes="(max-width: 480px) calc(100vw - 48px), (max-width: 760px) 140px, 220px" alt="" loading="lazy" decoding="async" />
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
    )))}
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
      <div className="viewer-name" aria-live="polite">{title}</div>
      {product.diningSize && <Seats product={product} pt={pt} />}
      <div className="viewer-actions">
        <Heart product={product} pt={pt} size={18} />
        <LocalizedLink className="viewer-link" to={cardRoute(product)} state={{ product }}>
          {pt ? 'Ver produto' : 'View product'}
        </LocalizedLink>
      </div>
    </>}>
    <StudioImage key={product.id} src={productThumbnail(product)} srcSet={productSrcSet(productThumbnail(product))} sizes="100vw" whiteCanvas={isSicilySetCard(product)} alt={title} />
  </PhotoViewer>
}
