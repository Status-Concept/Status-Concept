import LocalizedLink from '../LocalizedLink'
import { useLocalizedNavigate } from '../../hooks/useLocalizedNavigate'
import { enquiryPath, searchedPath } from '../../utils/enquiryPath'
import { popularSearches, searchWithoutSeats } from '../../utils/productSearch'
import { productCount } from '../../utils/productLinks'
import { pagesFor } from '../../utils/searchPages'
import { CATEGORY_TITLES } from '../../utils/siteMetadata'

export function EmptySearch({ query, products = [], pt }) {
  const goTo = useLocalizedNavigate()
  const suggestions = [...new Set([searchWithoutSeats(products, query), ...popularSearches[pt ? 'pt' : 'en']].filter(Boolean))]
  // "Entrega" is a question about the shop: the page that answers it comes before other searches.
  const pages = pagesFor(query).slice(0, 3)
  return <div className="rd-search-empty" role="status">
    <span className="rd-kicker fs">No results for</span>
    <h2 className="ff" data-no-translate>“{query}”</h2>
    <p className="fs">Try a product type, collection or material, or ask our showroom team for help.</p>
    <div className="rd-search-empty-actions" data-no-translate>
      {pages.map(({ key, label, path }) => <LocalizedLink key={key} to={path}>{label[pt ? 1 : 0]}</LocalizedLink>)}
      {suggestions.map(suggestion => (
        <button key={suggestion} type="button" onClick={() => goTo(`/products?q=${encodeURIComponent(suggestion)}`)}>{suggestion}</button>
      ))}
    </div>
    <LocalizedLink className="rd-search-empty-contact fs" to={searchedPath(query)}>Ask the showroom team</LocalizedLink>
  </div>
}

/** The search found pieces, and the filters or the category chosen hide them all. */
export function EmptyFilters({ query, count, onClear, pt }) {
  return <div className="rd-search-empty" role="status" data-no-translate>
    <h2 className="ff">{pt ? 'Nenhuma peça com estes filtros' : 'No pieces with these filters'}</h2>
    <p className="fs">{pt ? `A pesquisa “${query}” encontra ${productCount(count, true)}.` : `The search “${query}” finds ${productCount(count, false)}.`}</p>
    <div className="rd-search-empty-actions">
      <button type="button" onClick={onClear}>{pt ? 'Retirar os filtros' : 'Clear the filters'}</button>
    </div>
  </div>
}

function reason({ category, categoryName, unknownCollection, filtered, builtIn, pt }) {
  if (unknownCollection && category === 'kitchen') return pt ? 'Esta gama já não está disponível. Veja as que há:' : 'This range is no longer available. Here are the ones we have:'
  if (unknownCollection) return pt ? 'Esta coleção já não está disponível. Veja as que há:' : 'This collection is no longer available. Here are the ones we have:'
  if (filtered) return pt ? 'Não há produtos com estes filtros. Experimente retirar um deles.' : 'No products match these filters. Try removing one.'
  if (category === 'tables') return pt ? 'Ainda não há mesas de centro nem de apoio publicadas individualmente. Os conjuntos continuam na secção Lounge.' : 'No individual coffee or side tables are listed yet. Furniture sets remain in Lounge.'
  if (builtIn) return 'Built-in kitchen products are being curated. Contact the showroom for current options.'
  const named = CATEGORY_TITLES[category]
  return pt ? `Ainda não há peças ${named ? `em ${categoryName}` : 'nesta categoria'}. Fale com o showroom.`
    : `No pieces in ${named ? categoryName : 'this category'} yet. Contact the showroom.`
}

/** A list without products says why, and offers the nearest list that has some. */
export function EmptyList({ category, categoryName, collections, unknownCollection, filtered, builtIn, pt }) {
  const nearest = category === 'tables' ? '/products?cat=lounge' : builtIn ? '/products?cat=kitchen' : unknownCollection ? `/products?cat=${category}` : '/products'
  return <div className="fs" role="status" style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--text-grey)' }}>
    {reason({ category, categoryName, unknownCollection, filtered, builtIn, pt })}
    {unknownCollection && <nav className="catalogue-recovery" data-no-translate aria-label={pt ? 'Peças que existem' : 'Pieces we have'}>
      {collections.map(({ value, label }) => <LocalizedLink key={value} className="statvs-text-link" to={`/products?cat=${category}&collection=${value}`}>{label}</LocalizedLink>)}
    </nav>}
    <div className="catalogue-recovery">
      <LocalizedLink className="statvs-text-link" to={nearest}>{builtIn ? (pt ? 'Ver cozinhas modulares' : 'See the modular kitchens') : pt ? 'Explorar mobiliário' : 'Explore furniture'}</LocalizedLink>
      <LocalizedLink className="statvs-text-link" to={enquiryPath({ name: builtIn ? ['Built-in kitchens', 'Cozinhas de encastrar'] : CATEGORY_TITLES[category] || ['Outdoor furniture', 'Mobiliário de exterior'], category })}>{pt ? 'Pedir informações' : 'Ask the showroom'}</LocalizedLink>
    </div>
  </div>
}
