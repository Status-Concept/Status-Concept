import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CollectionFilm from '../components/CollectionFilm'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import PageErrorBoundary from '../components/PageErrorBoundary'
import { SITE_FEATURES } from '../config/sitePhase'
import { inspirationSets } from '../data/inspirationSets'
import { enquiryPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'
import { productSrcSet } from '../utils/imageVariants'
import { productSlug } from '../utils/productSlugs'

// The build sets this constant (scripts/pages-assets.mjs), so its titles stay out while the archive is off.
const ImageArchive = import.meta.env.IMAGE_ARCHIVE !== false && lazy(() => import('../components/ImageArchive'))

// The names are written here so this page does not load the whole catalogue.
// status-concept-images.test.jsx compares them with it.
// Photographs first. An illustration comes last and says what it is.
const featured = [
  { id: 'tahiti-2', name: 'Tahiti Corner Sofa', ptName: 'Sofá de canto Tahiti', image: 'catalog/tahiti-2/01-v2' },
  { id: 'antalya-daybed', name: 'Antalya Daybed', ptName: 'Cama de exterior Antalya', image: 'catalog/antalya-daybed/01-v2' },

  { id: 'tokyo-lounge', name: 'Tokyo Lounge Set', ptName: 'Conjunto Tokyo', image: 'catalog/tokyo-lounge/03' },
  { id: 'luanda-2', name: 'Luanda Lounge with Daybed', ptName: 'Conjunto Luanda com cama de exterior', image: 'terrace/luanda-2-v2', illustration: true },
  { id: 'gibraltar', name: 'Gibraltar Double Sun Lounger', ptName: 'Espreguiçadeira dupla Gibraltar', image: 'terrace/gibraltar', illustration: true },
  { id: 'sicily-modular-set', name: 'Sicily Modular Set', ptName: 'Conjunto modular Sicily', image: 'terrace/sicily-modular-set-v4', illustration: true },
].map(piece => ({ ...piece, image: `/product-images/${piece.image}.webp` }))

/** The sets of a table and its chairs, each with links to its pieces. Old addresses of the sets lead to their place here. */
function DiningSets({ pt }) {
  return <section className="inspiration-sets" id="dining" aria-labelledby="dining-sets-title">
    <h2 id="dining-sets-title" className="ff">{pt ? 'Conjuntos de jantar' : 'Dining sets'}</h2>
    <ul>
      {inspirationSets.map(({ id, name, ptName, image, illustration, pieces }) => <li key={id} id={productSlug(id)}>
        <img src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1080px) 50vw, 33vw" alt="" loading="lazy" decoding="async" />
        <div className="collection-index-caption"><h3 className="ff" data-no-translate>{pt ? ptName : name}</h3>
          {illustration && <small data-no-translate>{pt ? 'Ilustração IA' : 'AI illustration'}</small>}</div>
        {/* A set with a piece that is not known to be sold on its own is asked for whole. */}
        <p className="fs" data-no-translate>
          {pieces.map(piece => <LocalizedLink key={piece.id} className="statvs-text-link" to={'/product/' + piece.id + (piece.query || '')}>{pt ? piece.ptName : piece.name}</LocalizedLink>)}
          {pieces.length < 2 && <LocalizedLink className="statvs-text-link" aria-label={pt ? `Pedir proposta: ${ptName}` : `Request a proposal: ${name}`} to={enquiryPath({ name: [name, ptName], category: 'dining' })}>{pt ? 'Pedir proposta' : 'Request a proposal'}</LocalizedLink>}
        </p>
      </li>)}
    </ul>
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
      <main>
      <div className="rd-page-head images-page-head">
        <h1 className="rd-title ff">{isPortuguese ? 'Inspiração' : 'Inspiration'}</h1>
        <LocalizedLink className="statvs-text-link" to="/projects">{isPortuguese ? 'Planear o terraço' : 'Plan your terrace'}</LocalizedLink>
      </div>

      <div className="images-page">
        <section className="collection-films" aria-label={isPortuguese ? 'Filme' : 'Film'}>
          <CollectionFilm pt={isPortuguese} />
        </section>
        <section className="images-featured" aria-label={isPortuguese ? 'Ambientes selecionados' : 'Selected settings'}>
          {featured.map(({ id, name, ptName, image, illustration }, index) => (
            <LocalizedLink className="collection-index-card" key={id} to={`/product/${id}`}>
              <img src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1080px) 50vw, 33vw" alt="" loading={index ? 'lazy' : 'eager'} decoding="async" />
              <div className="collection-index-caption"><h2 data-no-translate>{isPortuguese ? ptName : name}</h2>
                {illustration && <small data-no-translate>{isPortuguese ? 'Ilustração IA' : 'AI illustration'}</small>}</div>
            </LocalizedLink>
          ))}
        </section>
        <DiningSets pt={isPortuguese} />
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
      </div>
      </main>
    </Layout>
  )
}
