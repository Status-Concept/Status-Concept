import { passFocus } from '../utils/passFocus'
import { useEffect, useMemo, useRef, useState } from 'react'
import PhotoViewer from './PhotoViewer'
import { uniquePhotos } from '../data/uniquePhotos'
import { libraryPhotos } from '../data/libraryPhotos'
import { normalizeSearchText } from '../utils/productSearch'
import '../styles/image-archive.css'

const SOURCE_OPTIONS = [
  { key: 'all', label: 'All sources' },
  { key: 'Furniture catalogue', label: 'Furniture catalogue' },
  { key: 'Draco kitchens', label: 'Draco kitchens' },
  { key: 'Curated', label: 'Curated' },
]

const letterSort = (a, b) => {
  if (a === '_') return 1
  if (b === '_') return -1
  return a.localeCompare(b, undefined, { numeric: true })
}

// Every catalogue photograph, with search and filters. Shown while SITE_FEATURES.imageArchive is on.
export default function ImageArchive({ pt: isPortuguese }) {
  const images = libraryPhotos(isPortuguese ? 'pt' : 'en')
  const total = useMemo(() => uniquePhotos(images).length, [images])
  const [query, setQuery] = useState('')
  const [chosenLetter, setLetter] = useState('all')
  const [source, setSource] = useState('all')
  const [view, setView] = useState('grid')
  const [activeImage, setActiveImage] = useState(null)
  const [page, setPage] = useState({ key: '', count: 36 })

  const letters = useMemo(() => (
    [...new Set(images.map((image) => image.letter))].sort(letterSort)
  ), [images])
  // Titles start with other letters in the other language.
  const letter = letters.includes(chosenLetter) ? chosenLetter : 'all'

  const filteredImages = useMemo(() => {
    const needle = normalizeSearchText(query)
    return uniquePhotos(images.filter((image) => {
      const matchesQuery = !needle || image.search.includes(needle)
      const matchesLetter = letter === 'all' || image.letter === letter
      const matchesSource = source === 'all' || image.source === source
      return matchesQuery && matchesLetter && matchesSource
    }))
  }, [images, letter, query, source])
  const filterKey = JSON.stringify([letter, query, source])
  const visibleCount = page.key === filterKey ? page.count : 36
  const visibleImages = filteredImages.slice(0, visibleCount)
  const activeIndex = activeImage ? filteredImages.findIndex((image) => image.id === activeImage.id) : -1

  // The last photographs are in and the button that brought them goes away: the keyboard goes on from the first of them.
  const grid = useRef(null)
  const firstNew = useRef(null)
  useEffect(() => {
    if (firstNew.current !== null) grid.current?.children[firstNew.current]?.querySelector('button')?.focus()
    firstNew.current = null
  }, [visibleCount])
  const showMore = () => {
    if (visibleCount + 36 >= filteredImages.length) firstNew.current = visibleCount
    setPage({ key: filterKey, count: visibleCount + 36 })
  }

  const clearFilters = () => {
    document.getElementById('image-library-search').focus()
    setQuery('')
    setLetter('all')
    setSource('all')
    setPage({ key: '', count: 36 })
  }
  const changeFilter = (setter, value) => {
    setter(value)
    setPage({ key: '', count: 36 })
  }

  const hasFilters = Boolean(query.trim()) || letter !== 'all' || source !== 'all'

  return (
    <>
        <section className="images-toolbar" aria-label={isPortuguese ? 'Filtros de imagens' : 'Image filters'}>
          <div className="images-search fs">
            <label className="sr-only" htmlFor="image-library-search">{isPortuguese ? 'Pesquisar imagens' : 'Search images'}</label>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
              <circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m15.7 15.7 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="image-library-search"
              type="search"
              value={query}
              onChange={(event) => changeFilter(setQuery, event.target.value)}
              placeholder={isPortuguese ? 'Pesquisar nomes de imagens ou produtos' : 'Search image or product names'}
            />
            {query && <button type="button" className="images-search-clear" onClick={event => { passFocus(event, '.images-search', 'input'); changeFilter(setQuery, '') }} aria-label={isPortuguese ? 'Limpar pesquisa' : 'Clear search'}>×</button>}
          </div>

          <div className="images-filter-row">
            <div className="images-source-filters" role="group" aria-label={isPortuguese ? 'Filtrar por origem' : 'Filter by source'}>
              {SOURCE_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.key}
                  className={`images-filter-pill fs ${source === option.key ? 'active' : ''}`}
                  aria-pressed={source === option.key}
                  onClick={() => changeFilter(setSource, option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="images-toolbar-end">
              <div className="images-result-count fs">
                <span>Images shown</span>
                <strong data-no-translate>{filteredImages.length} / {total}</strong>
              </div>
              <div className="images-view-toggle" role="group" aria-label={isPortuguese ? 'Modo de vista' : 'View mode'}>
                <button type="button" className={`fs ${view === 'grid' ? 'active' : ''}`} aria-label={isPortuguese ? 'Vista em grelha' : 'Grid view'} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
                  <span aria-hidden="true">▦</span>
                </button>
                <button type="button" className={`fs ${view === 'list' ? 'active' : ''}`} aria-label={isPortuguese ? 'Vista em lista' : 'List view'} aria-pressed={view === 'list'} onClick={() => setView('list')}>
                  <span aria-hidden="true">☷</span>
                </button>
              </div>
            </div>
          </div>

          <div className="images-letter-rail" role="group" aria-label={isPortuguese ? 'Filtrar por letra' : 'Filter by first letter'}>
            <button type="button" className={`fs ${letter === 'all' ? 'active' : ''}`} aria-pressed={letter === 'all'} onClick={() => changeFilter(setLetter, 'all')}>All</button>
            {letters.map((item) => (
              <button type="button" className={`fs ${letter === item ? 'active' : ''}`} aria-pressed={letter === item} key={item} onClick={() => changeFilter(setLetter, item)}>{item === '_' ? 'Other' : item}</button>
            ))}
          </div>
        </section>

        <p className="sr-only" role="status" data-no-translate>{filteredImages.length > 0 ? '' : isPortuguese ? 'Nenhuma fotografia encontrada' : 'No photographs found'}</p>
        {filteredImages.length > 0 ? (
          <section ref={grid} className={`images-grid ${view}`} aria-label={isPortuguese ? 'Galeria de imagens' : 'Image gallery'}>
            {visibleImages.map((image, index) => (
              <article className="images-card" key={image.id}>
                <button type="button" className="images-card-media" onClick={() => setActiveImage(image)} aria-label={`${isPortuguese ? 'Abrir' : 'Open'} ${image.productName}`}>
                  <img src={image.src} alt={image.productName} loading={index < 8 ? 'eager' : 'lazy'} decoding="async" />
                </button>
                <div className="images-card-copy">
                  <h2 className="ff" data-no-translate>{image.productName}</h2>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="images-empty">
            <span className="rd-kicker fs">No matches yet</span>
            <h2 className="ff">Try a broader selection.</h2>
            <p className="fs">Search by product name, choose another source, or clear the filters.</p>
            {hasFilters && <button type="button" className="cb cd fs" onClick={clearFilters}>Clear filters</button>}
          </section>
        )}
        {filteredImages.length > 0 && <div className="images-pagination fs">
          <p role="status">{isPortuguese ? 'Imagens carregadas' : 'Images loaded'}: {Math.min(visibleCount, filteredImages.length)} / {filteredImages.length}</p>
          {visibleCount < filteredImages.length && <button type="button" className="cb cd fs" onClick={showMore}>{isPortuguese ? 'Carregar mais imagens' : 'Load more images'}</button>}
        </div>}
      {activeImage && (
        <PhotoViewer pt={isPortuguese} label={activeImage.productName}
          index={activeIndex} count={filteredImages.length}
          onSelect={index => setActiveImage(filteredImages[index])}
          onClose={() => setActiveImage(null)}
          caption={<div className="viewer-name">
            <small>{activeImage.imageFile} · {activeImage.source}</small>
            {activeImage.productName}
          </div>}>
          <img key={activeImage.id} src={activeImage.src} alt={activeImage.productName} />
        </PhotoViewer>
      )}
    </>
  )
}
