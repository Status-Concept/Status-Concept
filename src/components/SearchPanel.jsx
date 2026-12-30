import StudioImage from './StudioImage'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { searchReveal } from './searchReveal'
import { useLocation } from 'react-router-dom'
import LocalizedLink from './LocalizedLink'
import ProductBrand from './ProductBrand'
import { publicSearchProducts } from '../data/productCatalog'
import { useLocalizedNavigate } from '../hooks/useLocalizedNavigate'
import { useBackToClose } from '../hooks/useBackToClose'
import { useInertPage } from '../hooks/useInertPage'
import { getProductFacets } from '../data/productTaxonomy'
import { productCollectionLabel } from '../utils/productLabels'
import { productCount, productRoute } from '../utils/productLinks'
import { asksForDiningSets, findResults, normalizeSearchText, popularSearches } from '../utils/productSearch'
import { searchText } from '../utils/searchText'
import { CATEGORY_TITLES } from '../utils/siteMetadata'
import { searchedPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'
import { productSrcSet } from '../utils/imageVariants'
import { productThumbnail } from '../utils/productThumbnail'

const CATEGORY_LINKS = [
  { key: 'lounge', label: 'Lounge', path: '/products?cat=lounge', keywords: 'sofa sofas lounge chair armchair modular poltrona cadeira' },
  { key: 'dining', label: 'Dining', path: '/products?cat=dining', keywords: 'dining table tables chair chairs mesa mesas refeicao refeicoes jantar cadeira cadeiras' },
  { key: 'tables', label: 'Coffee & side tables', path: '/products?cat=tables', keywords: 'coffee side table tables mesa mesas de centro apoio' },
  { key: 'sunlounger', label: 'Sun loungers & daybeds', path: '/products?cat=sunlounger', keywords: 'sun lounger daybed day bed pool espreguicadeira cama camas de exterior piscina' },
  { key: 'shade', label: 'Shade solutions', path: '/products?cat=shade', keywords: 'shade parasol umbrella pergola glatz sombra chapeu sol' },
  { key: 'kitchen', label: 'Outdoor kitchens', path: '/products?cat=kitchen', keywords: 'kitchen barbecue bbq grill cozinha cozinhas de exterior churrasqueira grelhador' },
]

const PAGE_LINKS = [
  { key: 'showrooms', label: 'Showrooms', eyebrow: 'Visit', path: '/about', keywords: 'showroom showrooms visit directions almancil quinta do lago loja exposicao morada' },
  { key: 'inspiration', label: 'Inspiration', eyebrow: 'Photographs', path: '/images#dining', keywords: 'inspiration inspiracao dining set sets conjunto conjuntos de jantar ambiente ambientes' },
  { key: 'contact', label: 'Contact', eyebrow: 'Speak with us', path: '/contact', keywords: 'contact quote proposal appointment whatsapp email telefone contacto orcamento proposta preco precos price prices' },
]

const categoryTitle = (category, pt) => CATEGORY_TITLES[category]?.[pt ? 1 : 0] || (pt ? 'Mobiliário de exterior' : 'Outdoor furniture')
function matchesQuery(item, query) {
  const document = normalizeSearchText(`${item.label} ${item.keywords}`)
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  const terms = document.split(' ')
  return words.length > 0 && words.every(word => terms.some(term =>
    term.startsWith(word) || term + 's' === word))
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none">
      <circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m15.7 15.7 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function SearchPanel({ open, onClose, trigger, fromIcon }) {
  const navigate = useLocalizedNavigate()
  const location = useLocation()
  const inputRef = useRef(null)
  const panelRef = useRef(null)
  const previousFocusRef = useRef(null)
  const reveal = useRef(null)
  const [text, setText] = useState('')
  const query = searchText(text)
  const [activeIndex, setActiveIndex] = useState(-1)
  const isPortuguese = getLangFromPath(location.pathname) === 'pt'
  useBackToClose(open, onClose)
  useInertPage(open, panelRef)
  const searchLabel = isPortuguese ? 'Pesquisar produtos ou materiais' : 'Search products or materials'

  // The same list as the results page, so the numbers here are the numbers there.
  const { collection: collectionMatch, found: fullProductResults } = useMemo(() => findResults(publicSearchProducts, query), [query])
  const productResults = useMemo(() => fullProductResults.slice(0, 6), [fullProductResults])
  const categoryResults = useMemo(
    () => (query ? CATEGORY_LINKS.filter((item) => matchesQuery(item, query)).slice(0, 3) : []),
    [query],
  )
  const pageResults = useMemo(
    () => (query ? PAGE_LINKS.filter((item) => matchesQuery(item, query) || (item.key === 'inspiration' && asksForDiningSets(query))).slice(0, 3) : []),
    [query],
  )

  const suggestions = useMemo(() => [
    ...(collectionMatch ? [{ key: `collection-${collectionMatch.key}`, path: collectionMatch.path }] : []),
    ...productResults.map((product) => ({ key: `product-${product.id || product.name}`, path: productRoute(product) })),
    ...(productResults.length ? [{ key: 'all', path: `/products?q=${encodeURIComponent(query)}` }] : []),
    ...categoryResults.map((item) => ({ key: `category-${item.key}`, path: item.path })),
    ...pageResults.map((item) => ({ key: `page-${item.key}`, path: item.path })),
  ], [categoryResults, collectionMatch, pageResults, productResults, query])

  const suggestionIndexes = useMemo(
    () => new Map(suggestions.map((item, index) => [item.key, index])),
    [suggestions],
  )

  // Give the real input focus before the rest of the page becomes inert.
  // Keyboard shortcuts and following a result never wait for the reveal.
  useLayoutEffect(() => {
    if (!open) return
    previousFocusRef.current = trigger?.current || document.activeElement
    inputRef.current.focus({ preventScroll: true })
    if (!fromIcon) return
    const motion = searchReveal(panelRef.current, trigger?.current, onClose)
    reveal.current = motion
    return () => {
      motion?.cancel()
      reveal.current = null
    }
  }, [open, fromIcon, trigger, onClose])

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleEscape)
      previousFocusRef.current?.focus?.({ preventScroll: true })
    }
  }, [onClose, open])

  useEffect(() => {
    setActiveIndex(-1)
  }, [query])

  if (!open) return null

  const dismiss = event => {
    if (event.detail && reveal.current) reveal.current.dismiss()
    else onClose()
  }

  const goTo = (path) => {
    onClose()
    navigate(path)
  }

  const submitSearch = (event) => {
    event.preventDefault()
    if (!query) return
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      goTo(suggestions[activeIndex].path)
      return
    }
    goTo(`/products?q=${encodeURIComponent(query)}`)
  }

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && query) {
      event.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        goTo(suggestions[activeIndex].path)
      } else {
        goTo(`/products?q=${encodeURIComponent(query)}`)
      }
      return
    }
    if (!suggestions.length) return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const last = suggestions.length - 1
    const next = event.key === 'ArrowDown' ? (activeIndex >= last ? 0 : activeIndex + 1) : (activeIndex <= 0 ? last : activeIndex - 1)
    setActiveIndex(next)
    document.getElementById(`search-option-${next}`)?.scrollIntoView?.({ block: 'nearest' })
  }

  const trapFocus = (event) => {
    if (event.key !== 'Tab' || !panelRef.current) return
    const focusable = [...panelRef.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')]
      .filter((element) => !element.hasAttribute('hidden') && element.tabIndex >= 0)
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const renderOptionState = (key, className) => {
    const index = suggestionIndexes.get(key)
    return {
      id: `search-option-${index}`,
      role: 'option',
      tabIndex: -1,
      'aria-selected': activeIndex === index,
      className: [className, activeIndex === index && 'is-active'].filter(Boolean).join(' ') || undefined,
    }
  }

  const hasAnyResults = Boolean(collectionMatch) || productResults.length > 0 || categoryResults.length > 0 || pageResults.length > 0
  const found = !query ? '' : !hasAnyResults ? (isPortuguese ? 'Sem resultados' : 'No results')
    : fullProductResults.length > 0 ? `${productCount(fullProductResults.length, isPortuguese)} ${isPortuguese ? (fullProductResults.length === 1 ? 'encontrado' : 'encontrados') : 'found'}`
      : (isPortuguese ? `Sugestões: ${suggestions.length}` : `Suggestions: ${suggestions.length}`)

  return (
    <div className="site-search-layer">
      <div className="site-search-scrim" aria-hidden="true" onClick={dismiss} />
      <section ref={panelRef} className="site-search-panel" role="dialog" aria-modal="true" aria-label={isPortuguese ? 'Pesquisar na STATVS' : 'Search STATVS'} onKeyDown={trapFocus}>
        <div className="site-search-inner">
          <div className="site-search-heading">
            <span className="rd-kicker fs">Search the catalogue</span>
            <p className="ff">Find the right piece for your outdoor room.</p>
          </div>

          <form className="site-search-form" role="search" onSubmit={submitSearch}>
            <SearchIcon />
            <label className="sr-only" htmlFor="site-search-input">{searchLabel}</label>
            <input
              ref={inputRef}
              id="site-search-input"
              className="ff"
              type="search"
              autoComplete="off"
              value={text}
              placeholder={isPortuguese ? 'O que procura?' : 'Search products'}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={Boolean(query) && hasAnyResults}
              aria-controls={query && hasAnyResults ? 'site-search-results' : undefined}
              aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleInputKeyDown}
            />
            {text && (
              <button type="button" className="site-search-clear fs" onClick={() => { setText(''); inputRef.current?.focus() }}>Clear</button>
            )}
            <button type="button" className="site-search-close" aria-label={isPortuguese ? 'Fechar pesquisa' : 'Close search'} onClick={dismiss}>
              <span aria-hidden="true">×</span>
            </button>
          </form>
          <p className="sr-only" role="status" data-no-translate>{found}</p>

          <div className="site-search-content">
            {!query ? (
              <div className="site-search-start">
                <div>
                  <span className="site-search-label fs">Popular searches</span>
                  <div className="site-search-chips" data-no-translate>
                    {popularSearches[isPortuguese ? 'pt' : 'en'].map((item) => (
                      <LocalizedLink key={item} to={`/products?q=${encodeURIComponent(item)}`} onClick={onClose}>{item}</LocalizedLink>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="site-search-label fs">Browse by category</span>
                  <div className="site-search-categories">
                    {CATEGORY_LINKS.map((item) => (
                      <LocalizedLink key={item.key} to={item.path} onClick={onClose}>
                        <span>{item.label}</span>
                      </LocalizedLink>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div id="site-search-results" className="site-search-results" role={hasAnyResults ? 'listbox' : undefined} aria-label={isPortuguese ? 'Sugestões de pesquisa' : 'Search suggestions'}>
                {collectionMatch && (
                  <div className="site-search-group" role="group" aria-label={isPortuguese ? 'Coleção' : 'Collection'}>
                    <div className="site-search-group-head" aria-hidden="true">
                      <span className="site-search-label fs">Collection</span>
                      <span className="fs" data-no-translate>{productCount(collectionMatch.count, isPortuguese)}</span>
                    </div>
                    <LocalizedLink
                      to={collectionMatch.path}
                      {...renderOptionState(`collection-${collectionMatch.key}`, 'site-search-collection-result')}
                      onClick={onClose}
                    >
                      <span className="site-search-thumb">
                        {collectionMatch.image ? <StudioImage src={collectionMatch.image} srcSet={productSrcSet(collectionMatch.image)} sizes="148px" alt="" loading="eager" decoding="async" /> : <span aria-hidden="true">S</span>}
                      </span>
                      <span className="site-search-product-copy">
                        {collectionMatch.category && <span className="fs" data-no-translate>{categoryTitle(collectionMatch.category, isPortuguese)}</span>}
                        <strong className="ff" data-no-translate>{productCollectionLabel({ collection: collectionMatch.name }, isPortuguese)}</strong>
                        <small className="fs" data-no-translate>{productCount(collectionMatch.count, isPortuguese)} · {isPortuguese ? 'Abrir coleção' : 'Open collection'}</small>
                      </span>
                    </LocalizedLink>
                  </div>
                )}

                {productResults.length > 0 && (
                  <div className="site-search-group" role="group" aria-label={isPortuguese ? 'Produtos' : 'Products'}>
                    <div className="site-search-group-head" aria-hidden="true">
                      <span className="site-search-label fs">Products</span>
                      <span className="fs" data-no-translate>{fullProductResults.length} {isPortuguese ? (fullProductResults.length === 1 ? 'resultado' : 'resultados') : (fullProductResults.length === 1 ? 'match' : 'matches')}</span>
                    </div>
                    <div className="site-search-product-grid">
                      {productResults.map((product) => {
                        const key = `product-${product.id || product.name}`
                        const optionState = renderOptionState(key)
                        return (
                          <LocalizedLink key={key} to={productRoute(product)} {...optionState} onClick={onClose}>
                            <span className="site-search-thumb">
                              {product.img
                                ? <StudioImage src={productThumbnail(product)} srcSet={productSrcSet(productThumbnail(product))} sizes="88px" alt="" loading="eager" decoding="async" />
                                : <span aria-hidden="true">S</span>}
                            </span>
                            <span className="site-search-product-copy">
                              <span className="fs" data-no-translate>{categoryTitle(getProductFacets(product).category, isPortuguese)}</span>
                              <strong className="ff" data-no-translate>{isPortuguese && product.ptName ? product.ptName : product.name}</strong>
                              {productCollectionLabel(product, isPortuguese) && <small className="fs" data-no-translate><ProductBrand product={product} pt={isPortuguese} before={productCollectionLabel(product, isPortuguese)} /></small>}
                            </span>
                          </LocalizedLink>
                        )
                      })}
                    </div>
                    <LocalizedLink to={`/products?q=${encodeURIComponent(query)}`} {...renderOptionState('all', 'site-search-all fs')} onClick={onClose}>
                      <span data-no-translate>{fullProductResults.length === 1 ? (isPortuguese ? 'Ver o resultado' : 'View the result')
                        : isPortuguese ? `Ver os ${fullProductResults.length} resultados` : `View all ${fullProductResults.length} results`}</span>
                    </LocalizedLink>
                  </div>
                )}

                {categoryResults.length > 0 && (
                  <div className="site-search-group compact" role="group" aria-label={isPortuguese ? 'Categorias' : 'Categories'}>
                    <span className="site-search-label fs" aria-hidden="true">Browse by category</span>
                    {categoryResults.map((item) => {
                      const key = `category-${item.key}`
                      return (
                        <LocalizedLink key={key} to={item.path} {...renderOptionState(key)} onClick={onClose}>
                          <span>{item.label}</span>
                        </LocalizedLink>
                      )
                    })}
                  </div>
                )}

                {pageResults.length > 0 && (
                  <div className="site-search-group compact" role="group" aria-label={isPortuguese ? 'Serviços e páginas' : 'Services and pages'}>
                    <span className="site-search-label fs" aria-hidden="true">Services & pages</span>
                    {pageResults.map((item) => {
                      const key = `page-${item.key}`
                      return (
                        <LocalizedLink key={key} to={item.path} {...renderOptionState(key)} onClick={onClose}>
                          <span><small className="fs">{item.eyebrow}</small>{item.label}</span>
                        </LocalizedLink>
                      )
                    })}
                  </div>
                )}

                {!hasAnyResults && (
                  <div className="site-search-empty">
                    <span className="rd-kicker fs">No matches yet</span>
                    <h2 className="ff">Try a product type, collection or material</h2>
                    <p className="fs">Search for terms such as “modular sofa”, “teak”, “Glatz” or “outdoor kitchen”.</p>
                    <div className="site-search-chips">
                      {popularSearches[isPortuguese ? 'pt' : 'en'].map((item) => (
                        <button key={item} type="button" onClick={() => { setText(item); inputRef.current?.focus() }}>{item}</button>
                      ))}
                    </div>
                    <LocalizedLink className="site-search-contact fs" to={searchedPath(query)} onClick={onClose}>Ask the showroom team</LocalizedLink>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
