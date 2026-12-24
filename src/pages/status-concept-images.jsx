import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CollectionFilm from '../components/CollectionFilm'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import PageErrorBoundary from '../components/PageErrorBoundary'
import { SITE_FEATURES } from '../config/sitePhase'
import { getLangFromPath } from '../utils/language'
import { photographySrcSet, productSrcSet } from '../utils/imageVariants'

// The build sets this constant (scripts/pages-assets.mjs), so its titles stay out while the archive is off.
const ImageArchive = import.meta.env.IMAGE_ARCHIVE !== false && lazy(() => import('../components/ImageArchive'))

// The names are written here so this page does not load the whole catalogue.
// status-concept-images.test.jsx compares them with it.
const parasol = '/product-images/glatz/sombrano-s-plus/02.webp'
const sicily = '/product-images/terrace/sicily-modular-set-v3.webp'
const featured = [
  { id: 'sicily-modular-set', name: 'Sicily Modular Set', ptName: 'Conjunto modular Sicily', image: sicily, srcSet: productSrcSet(sicily) },
  { id: 'berlin-modular-sofa', name: 'Berlin Modular Sofa', ptName: 'Sofá modular Berlin', image: '/photography/berlin-800.webp', srcSet: photographySrcSet('berlin') },
  { id: 'glatz-sombrano-s-plus', name: 'SOMBRANO® S+', ptName: 'SOMBRANO® S+', image: parasol, srcSet: productSrcSet(parasol) },
]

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
          {featured.map(({ id, name, ptName, image, srcSet }, index) => (
            <LocalizedLink className="collection-index-card" key={id} to={`/product/${id}`}>
              <img src={image} srcSet={srcSet} sizes="(max-width: 760px) 90vw, 30vw" alt="" loading={index ? 'lazy' : 'eager'} decoding="async" />
              <div className="collection-index-caption"><h2 data-no-translate>{isPortuguese ? ptName : name}</h2></div>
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
