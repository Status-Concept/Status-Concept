import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CollectionFilm from '../components/CollectionFilm'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import PageErrorBoundary from '../components/PageErrorBoundary'
import { SITE_FEATURES } from '../config/sitePhase'
import { getLangFromPath } from '../utils/language'
import { productSrcSet } from '../utils/imageVariants'

// The build sets this constant (scripts/pages-assets.mjs), so its titles stay out while the archive is off.
const ImageArchive = import.meta.env.IMAGE_ARCHIVE !== false && lazy(() => import('../components/ImageArchive'))

// The names are written here so this page does not load the whole catalogue.
// status-concept-images.test.jsx compares them with it.
// Photographs first. An illustration comes last and says what it is.
const featured = [
  { id: 'tahiti-2', name: 'Tahiti Corner Sofa', ptName: 'Sofá de canto Tahiti', image: 'catalog/tahiti-2/01' },
  { id: 'antalya-daybed', name: 'Antalya Daybed', ptName: 'Cama de exterior Antalya', image: 'catalog/antalya-daybed/01' },
  { id: 'bern', name: 'Bern Dining Set', ptName: 'Conjunto de jantar Bern', image: 'catalog/bern/01' },
  { id: 'tokyo-lounge', name: 'Tokyo Lounge Set', ptName: 'Conjunto Tokyo', image: 'catalog/tokyo-lounge/03' },
  { id: 'gibraltar', name: 'Gibraltar Double Sun Lounger', ptName: 'Espreguiçadeira dupla Gibraltar', image: 'catalog/gibraltar/01' },
  { id: 'luanda-2', name: 'Luanda Lounge with Daybed', ptName: 'Conjunto Luanda com cama de exterior', image: 'catalog/luanda-2/01' },
  { id: 'lisbon-dining-table-lisbon-armchair', name: 'Lisbon Dining Table & Armchairs', ptName: 'Mesa de jantar e cadeiras com braços Lisbon', image: 'catalog/lisbon-dining-table-lisbon-armchair/01' },
  { id: 'glatz-sombrano-s-plus', name: 'SOMBRANO® S+', ptName: 'SOMBRANO® S+', image: 'glatz/sombrano-s-plus/02' },
  { id: 'sicily-modular-set', name: 'Sicily Modular Set', ptName: 'Conjunto modular Sicily', image: 'terrace/sicily-modular-set-v3', illustration: true },
].map(piece => ({ ...piece, image: `/product-images/${piece.image}.webp` }))

export default function Images() {
  const location = useLocation()
  const isPortuguese = getLangFromPath(location.pathname) === 'pt'
  const [archiveOpen, setArchiveOpen] = useState(false)

  return (
    <Layout>
      <main>
      <div className="rd-page-head images-page-head">
        <h1 className="rd-title ff">{isPortuguese ? 'Inspiração' : 'Inspiration'}</h1>
        <LocalizedLink className="statvs-text-link" to="/projects">{isPortuguese ? 'Planear o terraço' : 'Plan your terrace'} <span aria-hidden="true">→</span></LocalizedLink>
      </div>

      <div className="images-page">
        <section className="collection-films" aria-label={isPortuguese ? 'Filme' : 'Film'}>
          <CollectionFilm pt={isPortuguese} />
        </section>
        <section className="images-featured" aria-label={isPortuguese ? 'Ambientes selecionados' : 'Selected settings'}>
          {featured.map(({ id, name, ptName, image, illustration }, index) => (
            <LocalizedLink className="collection-index-card" key={id} to={`/product/${id}`}>
              <img src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw" alt="" loading={index ? 'lazy' : 'eager'} decoding="async" />
              <div className="collection-index-caption"><h2 data-no-translate>{isPortuguese ? ptName : name}</h2>
                {illustration && <small data-no-translate>{isPortuguese ? 'Ilustração IA' : 'AI illustration'}</small>}</div>
            </LocalizedLink>
          ))}
        </section>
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
