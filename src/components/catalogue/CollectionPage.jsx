import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { Heart } from './ProductCards'
import { LoopingFilm } from '../CollectionFilm'
import { CollectionStrip, FabricSelector, PiecePhoto } from '../CollectionFabrics'
import LocalizedLink from '../LocalizedLink'
import { baliCollectionHero } from '../../data/baliCollection'
import { collectionCovers } from '../../data/collectionCovers'
import { fabricTitle } from '../../data/fabrics'
import { canChooseFabric, fabricRoute, fabricVariants, openingFabric } from '../../utils/collectionFabrics'
import { ambientPhoto, titleOf } from '../../utils/productList'
import { productThumbnail } from '../../utils/productThumbnail'
import { fabricCode, fabricFor } from '../../utils/terrace'

const COLLECTION_VIDEOS = {
  luanda: 'luanda-collection-hero',
  antigua: 'antigua-collection-hero-20261105',
  oxford: 'oxford-collection-hero-20261105',
}

// The pieces of the collection together, where none of them has a photograph in a setting.
const TOGETHER = { laguna: '/product-images/catalog/laguna-dining-set/01.webp' }

// The cover of the Bella shows its sofa: among the dining pieces, the page opens on the table and its chairs.
const coverOf = (id, pieces) => id === 'bella' && pieces[0].category === 'dining' ? null : collectionCovers.get(id)

/** The whole collection, before a piece is chosen: its film, its cover, or its own pieces in a setting. */
const settingPhoto = (id, pieces) => (COLLECTION_VIDEOS[id] ? `/videos/${COLLECTION_VIDEOS[id]}-poster.webp`
  : id === 'bali' ? baliCollectionHero : coverOf(id, pieces) || TOGETHER[id] || pieces.map(ambientPhoto).find(Boolean))

function WholeCollection({ id, photo, pt }) {
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const film = COLLECTION_VIDEOS[id]
  return film && !still ? <LoopingFilm file={film} poster={photo} pt={pt} /> : <LargePhoto src={photo} pt={pt} />
}

const LargePhoto = ({ src, pt }) => <PiecePhoto src={src} pt={pt} sizes="(max-width: 1080px) calc(100vw - 40px), 58vw" fetchPriority="high" />

function pieceLabel(title, name) {
  // The family is already the heading. Keep any meaningful variant such as the frame.
  return title.replace(name, '').replace(/\s+/g, ' ').trim()
}

/** One collection: a large picture and the list of its pieces. The piece chosen is in the address, so Back returns to the one before. */
export default function CollectionPage({ id, name, pieces, chosenId, addressWith, back, pt }) {
  const chosen = pieces.find(piece => piece.id === chosenId)
  const [params, setParams] = useSearchParams()
  const variants = fabricVariants(chosen)
  const requested = fabricFor(params.get('fabric'))?.name
  const configurable = canChooseFabric(chosen, variants)
  const active = variants.find(option => option.name === requested) || variants.find(option => option.name === openingFabric(chosen))
  // A fixed piece (e.g. the table beside a sofa) keeps the last choice for its upholstered neighbours.
  const fabric = chosen && (configurable ? active?.name : requested || active?.name)
  const title = chosen && fabricTitle(titleOf(chosen, pt), active?.name)
  const changeFabric = variant => {
    if (variant?.name === active?.name) return
    const next = new URLSearchParams(params)
    if (variant) next.set('fabric', fabricCode(variant.name))
    else next.delete('fabric')
    setParams(next, { replace: true, state: { keepPlace: true, fabricChange: true } })
  }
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
    if (!strip.current) return
    const item = strip.current.querySelector('[aria-current]')?.getBoundingClientRect()
    const box = strip.current.getBoundingClientRect()
    if (item && (item.left < box.left || item.right > box.right)) strip.current.scrollLeft += item.left - box.left - (box.width - item.width) / 2
    // The same link can be activated again. History navigation restores its own position.
    if (shown.current === key) return
    shown.current = key
    if (!item || !state?.keepPlace || state.fabricChange || navigation === 'POP') return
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
    <main className={`collection-page statvs-frame${chosen ? ' piece-selected' : ''}`}>
      <header>
        <LocalizedLink className="rd-back-to-cats" to={back.to}><span aria-hidden="true">←</span> {back.label}</LocalizedLink>
        {!chosen && <h1 className="rd-title ff" data-no-translate>{name}</h1>}
      </header>
      <figure ref={photo} className="collection-photo" data-no-translate>
        <div className={setting && !chosen ? 'whole-collection' : undefined}>
          {chosen ? <LargePhoto src={active?.src || productThumbnail(chosen)} pt={pt} /> : <WholeCollection id={id} photo={whole} pt={pt} />}
        </div>
        <figcaption>
          <div>
            <p className={chosen ? 'sr-only' : undefined} aria-live="polite">{chosen ? title : pt ? 'Escolha uma peça para a ver aqui.' : 'Choose a piece to see it here.'}</p>
            {chosen && <>
              <h1 className="rd-title ff" aria-label={pieces.length === 1 ? title : undefined}>{name}</h1>
              <p className="piece-subtitle" key={chosen.id}>{pieceLabel(title, name)}</p>
              {configurable &&
                <FabricSelector variants={variants} selected={active?.name} onChange={changeFabric} pt={pt}
                  original={variants.length === 1 ? productThumbnail(chosen) : undefined} />}
              <div className="piece-actions">
                <Heart product={chosen} variant={active} pt={pt} size={23} />
                <LocalizedLink className="collection-open" to={fabricRoute(chosen, active)} state={{ product: chosen }}>
                  {pt ? 'Ver a peça' : 'View this piece'}
                  <svg width="25" height="18" viewBox="0 0 25 18" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
                    <path d="M1 9H23M17 3l6 6-6 6" />
                  </svg>
                </LocalizedLink>
              </div>
            </>}
          </div>
        </figcaption>
      </figure>
      {pieces.length > 1 && <CollectionStrip pieces={pieces} currentId={chosen?.id} name={name} fabric={fabric}
        pt={pt} addressWith={addressWith} listRef={strip} />}
    </main>
  )
}
