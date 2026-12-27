import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CollectionFilm from '../components/CollectionFilm'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import PageErrorBoundary from '../components/PageErrorBoundary'
import { SITE_FEATURES } from '../config/sitePhase'
import { inspirationSets } from '../data/inspirationSets'
import { enquiryPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'
import { cataloguePreview, productSrcSet } from '../utils/imageVariants'
import { productSlug } from '../utils/productSlugs'
import { useBackToClose } from '../hooks/useBackToClose'
import '../styles/inspiration.css'

// The build sets this constant (scripts/pages-assets.mjs), so its titles stay out while the archive is off.
const ImageArchive = import.meta.env.IMAGE_ARCHIVE !== false && lazy(() => import('../components/ImageArchive'))

// Pin coordinates are percentages of each original 16:9 photograph. The
// photographed scene and its pins share the same crop in the layout.
const scenes = [
  {
    name: 'Sicily', image: '/product-images/terrace/sicily-modular-set-v4.webp',
    ptAlt: 'Sofá modular e pufe Sicily junto à piscina, à sombra de oliveiras.',
    alt: 'Sicily modular sofa and ottoman beside the pool under olive trees.',
    pieces: [
      { to: '/product/sicily-modular-set', image: 'collection-covers/sicily-v3', name: 'Sicily Modular Set', ptName: 'Conjunto modular Sicily', x: 32, y: 54 },
      { to: '/product/sicily-modular-set?part=ottoman', image: 'cards-white-v1/sicily-ottoman', name: 'Sicily Ottoman', ptName: 'Pufe Sicily', x: 62, y: 64 },
    ],
  },
  {
    name: 'Tahiti', image: '/product-images/terrace/tahiti-2-v3.webp',
    ptAlt: 'Sofá de canto Tahiti com mesa de centro em teca num terraço abrigado.',
    alt: 'Tahiti corner sofa with a teak coffee table on a sheltered terrace.',
    pieces: [
      { to: '/product/tahiti-2', image: 'list-covers/tahiti-2', name: 'Tahiti Corner Sofa', ptName: 'Sofá de canto Tahiti', x: 33, y: 49 },
      { to: '/product/tahiti-coffee-table', image: 'collection-originals/tahiti-coffee-table-1', name: 'Tahiti Coffee Table', ptName: 'Mesa de centro Tahiti', x: 70, y: 62 },
    ],
  },
]

// The width each photograph fills once it is cropped to its place in the grid: one tall, two wide, two small.
const featuredSizes = index => index === 0 ? '(max-width: 760px) 68vw, (max-width: 1100px) 54vw, (max-width: 1920px) 47vw, 904px'
  : index < 3 ? '(max-width: 760px) 50vw, (max-width: 1920px) 30vw, 580px' : '(max-width: 760px) 52vw, (max-width: 1920px) 21vw, 404px'

function Scene({ scene, pt, first }) {
  return <section className="inspiration-scene" aria-label={scene.name} data-no-translate data-reveal="">
    <img className="scene-photo" src={scene.image} srcSet={productSrcSet(scene.image)}
      sizes="(max-width: 760px) 100vw, (max-width: 1920px) 74vw, 1410px"
      alt={pt ? scene.ptAlt : scene.alt} fetchPriority={first ? 'high' : undefined} decoding="async" />
    <div className="scene-pieces">
      {scene.pieces.map((piece, index) => {
        const image = '/product-images/' + piece.image + '.webp'
        return <LocalizedLink key={piece.to} to={piece.to}>
          {/* One link per piece: either the photograph or its label can be clicked. */}
          <span className="scene-map" aria-hidden="true">
            <span className="scene-point" style={{ left: piece.x + '%', top: piece.y + '%' }} />
          </span>
          <img data-reveal="" data-reveal-order={index + 1} src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) 44vw, (max-width: 1920px) 20vw, 380px"
            alt="" decoding="async" />
          <span className="scene-name">{pt ? piece.ptName : piece.name}</span>
          <span className="inspiration-link">{pt ? 'Ver peça' : 'View piece'}</span>
        </LocalizedLink>
      })}
    </div>
  </section>
}

// Keep the catalogue out of the page bundle. The tests compare these names with it.
const featured = [
  { id: 'oxford', name: 'Oxford Daybed', ptName: 'Cama de exterior Oxford', image: 'terrace/oxford-v2' },
  { id: 'tokyo-lounge', name: 'Tokyo Lounge Set', ptName: 'Conjunto Tokyo', image: 'catalog/tokyo-lounge/03' },
  { id: 'antalya-daybed', name: 'Antalya Daybed', ptName: 'Cama de exterior Antalya', image: 'catalog/antalya-daybed/01-v2' },
  { id: 'luanda', name: 'Luanda Corner Sofa & Table', ptName: 'Sofá de canto Luanda com mesa', image: 'terrace/luanda' },
  { id: 'gibraltar', name: 'Gibraltar Double Sun Lounger', ptName: 'Espreguiçadeira dupla Gibraltar', image: 'terrace/gibraltar' },
].map(piece => ({ ...piece, image: '/product-images/' + piece.image + '.webp' }))

// The small, silent loop and the full player never play at the same time.
// Leaving the mosaic preserves both the position and a visitor's manual pause.
function OxfordFilm({ pt }) {
  const dialog = useRef(null)
  const preview = useRef(null)
  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [open, setOpen] = useState(false)
  const name = pt ? 'Filme Oxford' : 'Oxford film'
  const close = () => dialog.current.close()
  useBackToClose(open, close)
  useEffect(() => {
    const film = preview.current
    if (!window.IntersectionObserver || open || paused) return
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let visible = false
    const stop = () => { if (!film.paused) film.pause() }
    const sync = () => {
      if (!visible || motion?.matches || navigator.connection?.saveData || document.hidden) return stop()
      // Autoplay may be blocked. The poster still opens the native player.
      if (film.paused) film.play().catch(() => {})
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15
      sync()
    }, { threshold: .15 })
    observer.observe(film)
    document.addEventListener('visibilitychange', sync)
    motion?.addEventListener?.('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion?.removeEventListener?.('change', sync)
      stop()
    }
  }, [open, paused])
  return <>
    <div className="inspiration-clip" data-reveal="" data-reveal-order="1">
      <button className="inspiration-play" type="button" aria-haspopup="dialog" onClick={() => {
        dialog.current.showModal()
        setOpen(true)
      }}>
        <video ref={preview} muted playsInline loop preload="none" aria-hidden="true" onPlaying={() => setStarted(true)}
          poster="/videos/oxford-collection-hero-20261105-poster.webp" src="/videos/oxford-collection-hero-20261105.mp4" />
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="44" height="44"><path d="M9 5v14l11-7z" /></svg>
        <span>{name}</span>
      </button>
      {started && <button type="button" className="inspiration-loop" onClick={() => setPaused(!paused)}
        aria-label={paused ? (pt ? 'Retomar pré-visualização' : 'Resume preview') : (pt ? 'Pausar pré-visualização' : 'Pause preview')}>
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" width="16" height="16">
          <path d={paused ? 'M6 3v14l11-7z' : 'M5 3h3v14H5zM12 3h3v14h-3z'} />
        </svg>
      </button>}
    </div>
    <dialog className="inspiration-film" aria-label={name} ref={dialog} onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div>
        <button type="button" aria-label={pt ? 'Fechar filme' : 'Close film'} onClick={close}>×</button>
        {open && <CollectionFilm pt={pt} playOnOpen />}
      </div>
    </dialog>
  </>
}

const diningSizes = index => '(max-width: 760px) 95vw, ' +
  (index < 3 ? '(max-width: 1920px) 33vw, 620px' : '(max-width: 1920px) 58vw, 1100px')

// Warm just the first spread on intent. Use the same candidate as the grid
// so the first frame already has photographs even on a large display.
function prepareSpread() {
  if (navigator.connection?.saveData) return
  for (const { scene } of inspirationSets.slice(3, 5)) {
    const image = new Image()
    image.sizes = diningSizes(3)
    image.srcset = productSrcSet(scene)
    image.src = scene
  }
}

/** Old product addresses still go directly to the chosen set and its links. */
function DiningSets({ pt, hash }) {
  const selected = inspirationSets.findIndex(set => productSlug(set.id) === hash)
  const [showAll, setShowAll] = useState(selected >= 3)
  const [open, setOpen] = useState(hash)
  const more = useRef(null)
  const firstExtra = useRef(null)
  const toggle = useRef(null)
  useLayoutEffect(() => {
    if (!toggle.current) return
    const target = showAll ? firstExtra.current : more.current
    if (toggle.current === 'keyboard') target.focus({ preventScroll: true })
    toggle.current = null
    // On short screens the first new row may otherwise appear below the fold.
    const { top, bottom } = target.getBoundingClientRect()
    if (showAll ? top > window.innerHeight * .52 : bottom < 100 || bottom > window.innerHeight) {
      target.scrollIntoView?.({
        block: showAll ? 'start' : 'center',
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }, [showAll])
  return <section className="inspiration-sets" id="dining" aria-labelledby="dining-sets-title" data-no-translate>
    <h2 id="dining-sets-title" data-reveal="">{pt ? 'Conjuntos de jantar' : 'Dining sets'}</h2>
    <ul id="dining-list">
      {inspirationSets.slice(0, showAll ? undefined : 3).map(({ id, name, ptName, collection, ptCollection, scene, studio, pieces }, index) => {
        const slug = productSlug(id)
        const expanded = open === slug
        const title = pt ? ptName : name
        const order = index < 3 ? index : (index - 3) % 2
        return <li key={id} id={slug} data-reveal="" data-reveal-order={order}>
          <h3>
            <button type="button" ref={index === 3 ? firstExtra : null} aria-expanded={expanded} aria-controls={slug + '-pieces'}
              onClick={() => setOpen(expanded ? '' : slug)}>
              <picture className={studio ? 'dining-studio' : undefined}>
                <img src={scene} srcSet={productSrcSet(scene)} sizes={diningSizes(index)} alt="" loading={index === 3 || index === 4 ? 'eager' : 'lazy'} decoding="async" />
              </picture>
              <span>{pt ? ptCollection || collection : collection}</span>
              <span className="inspiration-link">{expanded ? (pt ? 'Fechar' : 'Close') : (pt ? 'Ver peças' : 'View pieces')}</span>
            </button>
          </h3>
          <div className="dining-pieces" id={slug + '-pieces'} inert={!expanded} aria-hidden={!expanded}>
            <div>
              {pieces.map(piece => {
                const src = cataloguePreview(piece.thumbnail)
                return <LocalizedLink key={piece.id} to={'/product/' + piece.id + (piece.query || '')}>
                  <span>{expanded && <img src={src} srcSet={productSrcSet(src)} sizes="80px" alt="" decoding="async" />}</span>
                  {pt ? piece.ptName : piece.name}
                </LocalizedLink>
              })}
              {pieces.length < 2 && <LocalizedLink aria-label={(pt ? 'Pedir proposta: ' : 'Request a proposal: ') + title} to={enquiryPath({ name: [name, ptName], category: 'dining' })}>{pt ? 'Pedir proposta' : 'Request a proposal'}</LocalizedLink>}
            </div>
          </div>
        </li>
      })}
    </ul>
    <button type="button" className="inspiration-more" ref={more} aria-expanded={showAll} aria-controls="dining-list"
      onPointerEnter={showAll ? undefined : prepareSpread} onFocus={showAll ? undefined : prepareSpread}
      onClick={event => {
        toggle.current = event.detail === 0 ? 'keyboard' : 'pointer'
        setShowAll(!showAll)
      }}>
      {showAll ? (pt ? 'Ver menos conjuntos' : 'Show fewer sets') : (pt ? 'Ver todos os conjuntos' : 'View all sets')}
      <span aria-hidden="true">{showAll ? '−' : '+'}</span>
    </button>
  </section>
}

export default function Images() {
  const location = useLocation()
  const address = useRef(location.pathname)
  // The page comes after its address, so the browser had no place to go to. The same link again goes there again,
  // and the other language keeps the place the visitor is at.
  useEffect(() => {
    const sameLanguage = address.current === location.pathname
    address.current = location.pathname
    if (sameLanguage && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView?.()
  }, [location.pathname, location.hash, location.key])
  const isPortuguese = getLangFromPath(location.pathname) === 'pt'
  const [archiveOpen, setArchiveOpen] = useState(false)

  return (
    <Layout>
      <main className="inspiration-page">
        <div className="inspiration-scenes">
          {scenes.map((scene, index) => <Scene key={scene.name} scene={scene} pt={isPortuguese} first={index === 0} />)}
        </div>
        <div className="inspiration-heading" data-reveal="">
          <h1>{isPortuguese ? 'Inspiração' : 'Inspiration'}</h1>
          <LocalizedLink className="inspiration-link" to="/projects">{isPortuguese ? 'Planear o terraço' : 'Plan your terrace'}</LocalizedLink>
        </div>
        <section className="images-featured" aria-label={isPortuguese ? 'Ambientes selecionados' : 'Selected settings'} data-no-translate>
          {featured.map(({ id, name, ptName, image }, index) => (
            <LocalizedLink key={id} to={'/product/' + id} data-reveal="" data-reveal-order={index < 3 ? index : index - 1}>
              <img src={image} srcSet={productSrcSet(image)}
                sizes={featuredSizes(index)}
                alt="" loading="lazy" decoding="async" />
              <h2>{isPortuguese ? ptName : name}</h2>
            </LocalizedLink>
          ))}
          <OxfordFilm pt={isPortuguese} />
        </section>
        <DiningSets key={location.hash} hash={location.hash.slice(1)} pt={isPortuguese} />
        {SITE_FEATURES.imageArchive && <>
          <button type="button" className="cb cd images-archive-toggle" aria-expanded={archiveOpen} aria-controls="images-archive" onClick={() => setArchiveOpen(!archiveOpen)}>
            {archiveOpen ? (isPortuguese ? 'Fechar arquivo de imagens' : 'Close image archive') : (isPortuguese ? 'Ver arquivo completo' : 'View full archive')}
          </button>
          <div id="images-archive" hidden={!archiveOpen}>
            {archiveOpen && <PageErrorBoundary fallback={<p role="alert" data-no-translate>{isPortuguese
              ? 'Não foi possível carregar o arquivo. Verifique a ligação e recarregue a página.' : 'The archive could not be loaded. Check your connection and reload the page.'}</p>}>
              <Suspense fallback={null}><ImageArchive pt={isPortuguese} /></Suspense>
            </PageErrorBoundary>}
          </div>
        </>}
      </main>
    </Layout>
  )
}
