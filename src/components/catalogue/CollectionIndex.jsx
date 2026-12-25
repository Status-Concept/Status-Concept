import LocalizedLink from '../LocalizedLink'
import StudioImage from '../StudioImage'
import { productSrcSet } from '../../utils/imageVariants'

/** The collections of a category, each with one large picture. Every link keeps the order and the view chosen. */
export default function CollectionIndex({ collections, addressWith, pt }) {
  return (
    <main className="collection-index">
      <header className="collection-index-intro statvs-frame">
        <h1>{pt ? 'Coleções' : 'Collections'}</h1>
        <nav className="piece-picker" aria-label={pt ? 'Ambientes' : 'Outdoor spaces'}>
          <LocalizedLink aria-current="page" to={addressWith({ cat: 'lounge', browse: 'collections' })}>Lounge</LocalizedLink>
          <LocalizedLink to={addressWith({ cat: 'dining', type: 'sets', browse: null })}>{pt ? 'Refeições' : 'Dining'}</LocalizedLink>
        </nav>
        <LocalizedLink className="collection-index-link statvs-text-link" to={addressWith({ browse: null })}>{pt ? 'Ver produtos' : 'View products'}</LocalizedLink>
      </header>
      <section className="collection-index-grid statvs-frame" aria-label={pt ? 'Coleções' : 'Collections'}>
        {collections.map(({ key, name, image }, index) => (
          <LocalizedLink key={key} className="collection-index-card" to={addressWith({ browse: null, collection: key })}>
            {image && <StudioImage src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) calc(100vw - 40px), 50vw" alt="" loading={index ? 'lazy' : 'eager'} decoding="async" />}
            <div className="collection-index-caption">
              <h2>{name}</h2>
              <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d="M2.5 8h10.75M9 3.75 13.25 8 9 12.25" />
              </svg>
            </div>
          </LocalizedLink>
        ))}
        {!collections.length && <p>{pt ? 'Não há coleções nesta categoria.' : 'There are no collections in this category.'}</p>}
      </section>
    </main>
  )
}
