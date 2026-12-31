import { useLayoutEffect, useRef } from 'react'
import FabricImage from '../../colour-preview/FabricImage'
import { isTall, productSrcSet } from '../../utils/imageVariants'

const plainButton = cursor => ({ padding: 0, border: 'none', background: 'none', cursor, display: 'block' })

// The strip to swipe on (up to 760 px) and the large photograph are both on the page, one of them hidden.
// With one description of their width the browser fetches a single file for the two.
// The strip shows the whole photograph, so a tall one takes less of the width.
const mainSizes = image => `(max-width: 760px) ${isTall(image) ? '60vw' : '88vw'}, (max-width: 1100px) 94vw, 52vw`

/**
 * The photographs of a product: small ones to choose from, the open one, and a strip to swipe on
 * phones. `photos` has, for each one, its `image`, `original`, `view`, `alt` and `label`.
 * `piece` says which product, or part of a set, they belong to.
 */
export default function ProductPhotos({ photos, active, activeImg, piece, className, mainPhoto, pt, onSelect, onOpen, onError }) {
  const mobileGallery = useRef(null)
  const open = photos[active]

  // Before the page is painted, so that the strip on phones never reports its old position.
  useLayoutEffect(() => {
    const alignSelectedImage = () => {
      const track = mobileGallery.current
      const image = track?.children[activeImg] || track?.firstElementChild
      if (image) track.scrollLeft = image.offsetLeft - track.firstElementChild.offsetLeft
    }
    alignSelectedImage()
    window.addEventListener('resize', alignSelectedImage)
    return () => window.removeEventListener('resize', alignSelectedImage)
  }, [piece, activeImg])

  const readSwipe = event => {
    const track = event.currentTarget
    const index = [...track.children].findIndex(image => Math.abs(image.offsetLeft - track.firstElementChild.offsetLeft - track.scrollLeft) < 2)
    if (index >= 0 && index !== activeImg) onSelect(index)
  }

  return <section className={`rd-gallery-sticky${className}`} aria-label={pt ? 'Fotografias do produto' : 'Product gallery'}>
    <div ref={mainPhoto} className="rd-main-photo">
      <div ref={mobileGallery} className="rd-mobile-gallery-track" role="group" aria-label={pt ? 'Deslize para ver as fotografias' : 'Swipe through the product photos'} onScroll={readSwipe}>
        {photos.map(({ image, original, view, alt }, index) => (
          <button key={original} type="button" onClick={() => onOpen(index)} aria-label={(pt ? `Ampliar fotografia ${index + 1}` : `Open photo ${index + 1}`) + (alt ? `, ${alt}` : '')}>
            <FabricImage animated pt={pt} view={view} src={image} srcSet={productSrcSet(image)} sizes={mainSizes(image)} alt={alt} loading={index === active ? 'eager' : 'lazy'} fetchPriority={index === active ? 'high' : 'auto'} decoding="async" onError={() => onError(index)} />
          </button>
        ))}
      </div>
      <button className="rd-desktop-main-image" type="button" aria-label={(pt ? 'Ampliar fotografia' : 'Open full-size photo') + (open.alt ? `, ${open.alt}` : '')} onClick={() => onOpen(activeImg)} style={{ ...plainButton('zoom-in'), width: '100%' }}>
        <FabricImage animated pt={pt} view={open.view} src={open.image} srcSet={productSrcSet(open.image)} sizes={mainSizes(open.image)} loading="eager" fetchPriority="high" alt={open.alt} onError={() => onError(active)} />
      </button>
      <span className="open-photo-mark" aria-hidden="true">
        {photos.length > 1 && <span>{active + 1} / {photos.length}</span>}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
      </span>
    </div>
    <div className="rd-thumbs" hidden={photos.length < 2}>
      {photos.map(({ image, original, view, alt, label }, index) => (
        <button
          key={original}
          type="button"
          aria-label={(pt ? `Ver fotografia ${index + 1}` : `View photo ${index + 1}`) + (label || alt ? `, ${label || alt}` : '')}
          aria-pressed={active === index}
          onClick={() => onSelect(index)}
          style={plainButton('pointer')}
        >
          <FabricImage view={view}
            src={image}
            srcSet={productSrcSet(image)}
            sizes="72px"
            alt={alt}
            className={`rd-thumb ${active === index ? 'active' : ''}`}
            loading="lazy"
            decoding="async"
          />
          {label && <span className="colour-view-label" data-no-translate>{label}</span>}
        </button>
      ))}
    </div>
  </section>
}
