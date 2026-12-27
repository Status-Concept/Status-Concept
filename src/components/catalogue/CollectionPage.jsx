import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { CardLabel, Heart } from './ProductCards'
import { LoopingFilm } from '../CollectionFilm'
import LocalizedLink from '../LocalizedLink'
import StudioImage from '../StudioImage'
import { baliCollectionHero } from '../../data/baliCollection'
import { collectionCovers } from '../../data/collectionCovers'
import { productSrcSet } from '../../utils/imageVariants'
import { ambientPhoto, titleOf } from '../../utils/productList'
import { productRoute } from '../../utils/productLinks'
import { productThumbnail } from '../../utils/productThumbnail'

const COLLECTION_VIDEOS = {
  luanda: 'luanda-collection-hero',
  antigua: 'antigua-collection-hero-20261105',
  oxford: 'oxford-collection-hero-20261105',
}

// The pieces of the collection together, where none of them has a photograph in a setting.
const TOGETHER = { laguna: '/product-images/catalog/laguna-dining-set/01.webp' }

/** The whole collection, before a piece is chosen: its film, its cover, or its own pieces in a setting. */
const settingPhoto = (id, pieces) => (COLLECTION_VIDEOS[id] ? `/videos/${COLLECTION_VIDEOS[id]}-poster.jpg`
  : id === 'bali' ? baliCollectionHero : collectionCovers.get(id) || TOGETHER[id] || pieces.map(ambientPhoto).find(Boolean))

function WholeCollection({ id, photo, pt }) {
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const film = COLLECTION_VIDEOS[id]
  return film && !still ? <LoopingFilm file={film} poster={photo} pt={pt} /> : <LargePhoto src={photo} />
}

const LargePhoto = ({ src }) => <StudioImage src={src} srcSet={productSrcSet(src)} sizes="(max-width: 1080px) calc(100vw - 40px), 58vw" alt="" decoding="async" fetchPriority="high" />

/** One collection: a large picture and the list of its pieces. The piece chosen is in the address, so Back returns to the one before. */
export default function CollectionPage({ id, name, pieces, chosenId, addressWith, back, pt }) {
  const chosen = pieces.find(piece => piece.id === chosenId)
  const photo = useRef(null)
  const strip = useRef(null)
  const { key, state } = useLocation()
  const navigation = useNavigationType()
  const shown = useRef(key)
  // A sticky picture taller than the available space must be able to move past the header.
  useLayoutEffect(() => {
    const figure = photo.current
    const measure = () => figure.style.setProperty('--figure-height', `${figure.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(figure)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    // On a phone the pieces are in a strip that scrolls: the chosen one stays in sight, also when the page is opened on it.
    const item = strip.current.querySelector('[aria-current]')?.getBoundingClientRect()
    const box = strip.current.getBoundingClientRect()
    if (item && (item.left < box.left || item.right > box.right)) strip.current.scrollLeft += item.left - box.left - (box.width - item.width) / 2
    // The same link can be activated again. History navigation restores its own position.
    if (shown.current === key) return
    shown.current = key
    if (!item || !state?.keepPlace || navigation === 'POP') return
    const figure = photo.current
    const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement)
    const top = parseFloat(scrollPaddingTop) || 0
    const bottom = window.innerHeight - (parseFloat(scrollPaddingBottom) || 0)
    const fits = figure.offsetHeight <= bottom - top
    // On a short screen keep as much of the picture as possible above the controls.
    const target = fits ? figure : figure.querySelector('figcaption')
    const bounds = target.getBoundingClientRect()
    if (bounds.top >= top && bounds.bottom <= bottom) return
    const smooth = globalThis.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    target.scrollIntoView({ block: fits ? 'nearest' : 'end', behavior: smooth ? 'smooth' : 'instant' })
  }, [chosenId, key, navigation, state])
  // A piece cut out on white is shown whole: only a setting fills the frame.
  const setting = settingPhoto(id, pieces)
  const whole = setting || productThumbnail(pieces[0])
  return (
    <main className="collection-page statvs-frame">
      <header>
        <LocalizedLink className="rd-back-to-cats" to={back.to}><span aria-hidden="true">←</span> {back.label}</LocalizedLink>
        <h1 className="rd-title ff" data-no-translate>{name}</h1>
      </header>
      <figure ref={photo} className="collection-photo" data-no-translate>
        <div className={setting && !chosen ? 'whole-collection' : undefined}>{chosen ? <LargePhoto key={chosen.id} src={productThumbnail(chosen)} /> : <WholeCollection id={id} photo={whole} pt={pt} />}</div>
        <figcaption>
          <div>
            <p aria-live="polite">{chosen ? titleOf(chosen, pt) : pt ? 'Escolha uma peça para a ver aqui.' : 'Choose a piece to see it here.'}</p>
            {chosen && <CardLabel product={chosen} pt={pt} className="rd-product-cat fs" />}
          </div>
          {chosen && <>
            <Heart product={chosen} pt={pt} size={18} />
            <LocalizedLink className="collection-open" to={productRoute(chosen)} state={{ product: chosen }}>{pt ? 'Ver a peça' : 'View this piece'}</LocalizedLink>
          </>}
        </figcaption>
      </figure>
      <ul ref={strip} className="collection-pieces" aria-label={pt ? `Peças ${name}` : `${name} pieces`} data-no-translate>
        {pieces.map((piece, index) => (
          <li key={piece.id}>
            <LocalizedLink to={addressWith({ piece: piece.id })} state={{ keepPlace: true }} aria-current={piece === chosen ? 'true' : undefined}>
              <StudioImage src={productThumbnail(piece)} srcSet={productSrcSet(productThumbnail(piece))} sizes="(max-width: 760px) 44vw, (max-width: 1080px) 33vw, 18vw" alt="" loading={index < 4 ? 'eager' : 'lazy'} decoding="async" />
              <span>{titleOf(piece, pt)}</span>
            </LocalizedLink>
          </li>
        ))}
      </ul>
    </main>
  )
}
