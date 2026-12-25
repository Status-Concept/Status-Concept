import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import CatalogueLanding from '../components/catalogue/CatalogueLanding'
import CategoryRail from '../components/catalogue/CategoryRail'
import CollectionIndex from '../components/catalogue/CollectionIndex'
import { EmptyList, EmptySearch } from '../components/catalogue/EmptyResults'
import { ProductGrid, ProductRows, QuickView } from '../components/catalogue/ProductCards'
import ResultsSearch from '../components/catalogue/ResultsSearch'
import CatalogueToolbar from '../components/CatalogueToolbar'
import { LoopingFilm } from '../components/CollectionFilm'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import SetTables from '../components/SetTables'
import StudioImage from '../components/StudioImage'
import decorCategoryImg from '../assets/images/enhanced/category-decor-studio.webp'
import statuesCategoryImg from '../assets/images/enhanced/category-statues-studio.webp'
import { baliCollectionHero } from '../data/baliCollection'
import { collectionCovers } from '../data/collectionCovers'
import { familySlug } from '../data/collectionNames'
import { portuguese } from '../utils/portuguese'
import { productCollectionLabel } from '../utils/productLabels'
import { BRANDS, brandsOf } from '../data/furnitureBrands'
import { kitchenCollectionPhotos, kitchenHero } from '../data/kitchenHero'
import { kitchenRanges } from '../data/kitchenRanges'
import { publicSearchProducts as allProducts } from '../data/productCatalog'
import { CATEGORY_ALIASES, PRODUCT_CATEGORIES, getProductFacets } from '../data/productTaxonomy'
import { setsWithTable } from '../data/setTables'
import { categoryFromPath } from '../utils/categoryPaths'
import { photographySrcSet, productSrcSet } from '../utils/imageVariants'
import { getLangFromPath, withLang } from '../utils/language'
import {
  EDITORIAL_COLLECTION_KEYS, SUBCATEGORIES, ambientPhoto, collectionGroups, diningPool,
  expandProductCollection, refineProductResults, sortProducts, titleOf, typeNamed,
} from '../utils/productList'
import { productCount, slug } from '../utils/productLinks'
import { findResults } from '../utils/productSearch'
import { searchText } from '../utils/searchText'
import { CATEGORY_TITLES } from '../utils/siteMetadata'
import { withQuery } from '../utils/withQuery'

const COLLECTION_VIDEOS = {
  luanda: 'luanda-collection-hero',
  florida: 'florida-collection-hero',
  antigua: 'antigua-collection-hero-20261105',
  oxford: 'oxford-collection-hero-20261105',
}
const VALID_CATEGORIES = PRODUCT_CATEGORIES.map(category => category.key)
const LEGACY_CATEGORY_TYPES = { daybed: 'daybed', coffee: 'coffee', side: 'side', bar: 'bar', puffs: 'pouf' }

// These two photographs lose less at the sides in the square, so a phone needs a smaller copy than for the others.
const LESS_CROPPED = '(max-width: 760px) 60vw, 38vw'

const CATEGORIES = [
  { key: 'lounge', label: 'Lounge', chip: '/photography/berlin-v2-800.webp', chipSrcSet: photographySrcSet('berlin-v2'), title: 'Lounge' },
  { key: 'dining', label: 'Dining', chip: '/photography/florida-orlando-v2-800.webp', chipSrcSet: photographySrcSet('florida-orlando-v2'), title: 'Dining' },
  { key: 'tables', label: 'Coffee & side tables', chip: '/photography/bella-800.webp', chipSrcSet: photographySrcSet('bella'), chipPosition: '62% center', title: 'Coffee & side tables' },
  { key: 'sunlounger', label: 'Sun loungers', chip: '/product-images/catalog/gibraltar/01.webp', chipPosition: '42% center', title: 'Sun loungers & daybeds' },
  { key: 'shade', label: 'Shade solutions', chip: '/product-images/glatz/sombrano-s-plus/08.webp', chipSizes: LESS_CROPPED, title: 'Shade solutions' },
  { key: 'kitchen', label: 'Outdoor kitchens', chip: kitchenHero.src, chipSrcSet: kitchenHero.srcSet, chipSizes: LESS_CROPPED, banner: kitchenHero.src, title: 'Outdoor kitchens' },
  { key: 'decor', label: 'Accessories', ptLabel: 'Acessórios', chip: decorCategoryImg, title: 'Accessories' },
  { key: 'statues', label: 'Statues', chip: statuesCategoryImg, banner: statuesCategoryImg, title: 'Statues' },
]
// The names other lists and old links give to the same types.
const DINING_ALIASES = { 'bar-stool': 'bar', armchair: 'chair', 'dining-set': 'sets', set: 'sets' }
const DINING_TYPES = [
  ['', 'All pieces', 'Todas'], ['chair', 'Chairs', 'Cadeiras'],
  ['table', 'Tables', 'Mesas'], ['bar', 'Bar chairs', 'Cadeiras altas'],
  ['bar-table', 'Bar tables', 'Mesas altas'], ['sets', 'Dining sets', 'Conjuntos de jantar'],
]

const BRAND_OPTIONS = BRANDS.map(name => ({ value: name.toLowerCase(), label: name }))

// A category is offered once the catalogue has a product for it.
const stockedCategories = new Set(allProducts.map(product => getProductFacets(product).category))

const kitchenCollections = kitchenRanges.map(({ key, label }) => ({
  key, label,
  count: allProducts.filter(product => product.category === 'kitchen' && product.collection === key).length,
}))

/** What the address asks for: the category, the filters, the search and the way to show them. */
function readRequest(pageCategory, params) {
  const read = name => params.get(name)?.trim().toLowerCase() || ''
  const cat = params.get('cat')
  const collection = familySlug(params.get('collection')?.trim() || '')
  const type = read('type') || LEGACY_CATEGORY_TYPES[cat] || ''
  const resolved = collection === 'florida' ? 'dining'
    : cat === 'dining' && ['side', 'side-table', 'coffee', 'coffee-table'].includes(type) ? 'tables'
    : Object.hasOwn(CATEGORY_ALIASES, cat) ? CATEGORY_ALIASES[cat] : cat
  const category = VALID_CATEGORIES.includes(resolved) ? resolved : null
  const isKitchen = category === 'kitchen'
  return {
    category, collection, isKitchen,
    search: searchText(params.get('q')),
    family: params.get('family')?.trim() || '',
    // The kitchens have a single list of types, so ?type= and ?subcat= mean the same there.
    type: isKitchen ? '' : category === 'dining' ? type : typeNamed(type),
    subcategory: read('subcat') || (isKitchen ? type : ''),
    brand: BRAND_OPTIONS.find(({ value }) => value === read('brand'))?.value || '',
    builtIn: isKitchen && read('mode') === 'built-in',
    view: params.get('view') === 'list' ? 'list' : 'grid',
    sort: params.get('sort') === 'name' || (isKitchen && params.get('sort') === 'width') ? params.get('sort') : 'featured',
    collectionView: params.get('browse') === 'collections',
  }
}

export default function Products() {
  const navigate = useNavigate()
  const location = useLocation()
  const [query] = useSearchParams()
  const pt = getLangFromPath(location.pathname) === 'pt'
  const lang = pt ? 'pt' : 'en'
  // The category comes from the address, or from the query of a search or an old link.
  const pageCategory = categoryFromPath(location.pathname)
  const searchParams = useMemo(() => {
    const params = new URLSearchParams(query)
    if (pageCategory) params.set('cat', pageCategory)
    return params
  }, [query, pageCategory])
  const request = readRequest(pageCategory, searchParams)
  const { category, collection, isKitchen, family, subcategory: requestedSubcategory, brand, builtIn, search, view, sort } = request
  const hasSearch = Boolean(search)
  const dining = category === 'dining' && !hasSearch && !collection
  // The dining list has a tab for each of its types. A type it does not know shows them all.
  const diningType = DINING_ALIASES[request.type] || request.type
  const type = !dining ? request.type : DINING_TYPES.some(([value]) => value === diningType) ? diningType : ''
  const listedProducts = dining ? diningPool(allProducts, type) : allProducts
  const shownAddress = location.pathname + location.search

  // Close the quick view when the filters change, but not on first load: a reset
  // in an effect could land after an early click and close what it just opened.
  const [previewId, setPreviewId] = useState(null)
  const [previewAddress, setPreviewAddress] = useState(shownAddress)
  if (previewAddress !== shownAddress) {
    setPreviewAddress(shownAddress)
    setPreviewId(null)
  }

  // An option appears once the catalogue has a product for it. The one in the
  // address stays, so an old link still shows which filter to clear.
  const subcategories = (SUBCATEGORIES[category] || []).filter(({ key }) => key === requestedSubcategory
    || refineProductResults(listedProducts, { category, subcategory: key }).length > 0)
  const subcategory = subcategories.some(({ key }) => key === requestedSubcategory) ? requestedSubcategory : ''
  // A range also answers by its name, as links from the search had it.
  const kitchenRange = isKitchen && !builtIn ? kitchenCollections.find(({ key, label }) => [key, slug(label)].includes(collection))?.key : null
  const unknownRange = isKitchen && !builtIn && Boolean(collection) && !kitchenRange
  const isCollectionPage = Boolean(collection) && !hasSearch && !isKitchen
  const hasBrowseViews = ['lounge', 'dining', 'sunlounger'].includes(category) && !hasSearch && !collection
  const selectedCategory = CATEGORIES.find(({ key }) => key === category)
  const labelOf = item => (pt && item.ptLabel) || item.label

  const { collection: foundCollection, found } = findResults(allProducts, search)
  const offersCollection = foundCollection && EDITORIAL_COLLECTION_KEYS.has(foundCollection.key)
    && !(category || collection || family || subcategory || type)

  const { products, offersBrands } = (() => {
    if ((!category && !hasSearch) || unknownRange) return { products: [] }
    const candidates = expandProductCollection(hasSearch ? found : listedProducts, category === 'lounge' ? collection || family : '')
    const inCollection = { category, collection: isKitchen ? kitchenRange : collection || family, builtIn }
    const ofType = dining && type === 'sets' ? '' : type
    const listed = refineProductResults(candidates, { ...inCollection, subcategory, type: ofType, brand })
    // Of one brand only, the list has nothing to choose. The types of the dining page are its tabs, not a filter.
    const brandsHere = new Set(refineProductResults(candidates, { ...inCollection, type: dining ? ofType : '' }).flatMap(brandsOf))
    return {
      products: sortProducts(listed, { by: sort, hasSearch, dining, pt }),
      offersBrands: BRANDS.every(name => brandsHere.has(name)),
    }
  })()

  const groups = collectionGroups(listedProducts, category)
  const editorialCollections = groups.filter(({ key, productId }) => !productId && EDITORIAL_COLLECTION_KEYS.has(key))
  const goTo = (path, state) => navigate(withLang(path, lang), { state })
  // This address with something changed. Everything else the visitor chose stays, the order and the view too.
  const addressWith = changes => {
    const params = new URLSearchParams(searchParams)
    if (isKitchen && 'subcat' in changes) params.delete('type')
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    return withQuery('/products', params)
  }
  // The filters belong to one category; the order and the view chosen stay. Only the kitchens have widths.
  const categoryAddress = key => addressWith({
    cat: key, collection: null, family: null, subcat: null, type: null, mode: null, browse: null, ...(sort === 'width' && key !== 'kitchen' && { sort: null }),
  })
  // A filter keeps the visitor at the same place of the list. Another search starts at the top.
  const updateQuery = changes => goTo(addressWith(changes), { keepPlace: !('q' in changes) })

  // Old links with ?cat= move to the address of the category.
  const address = withLang(shownAddress, lang)
  if (!pageCategory && categoryFromPath(address.split('?')[0])) return <Navigate to={address} replace />
  const standalone = allProducts.find(product => product.standalone && product.collection === collection)
  if (standalone) return <Navigate to={withLang(`/product/${standalone.id}`, lang)} replace />
  const onlyPiece = collection && !hasSearch && !type && !subcategory && !EDITORIAL_COLLECTION_KEYS.has(collection)
    ? refineProductResults(allProducts, { category, collection }) : []
  if (onlyPiece.length === 1) return <Navigate to={withLang(`/product/${onlyPiece[0].id}`, lang)} replace />
  if (dining && request.collectionView) return <Navigate to={withLang('/products?cat=dining&type=sets', lang)} replace />

  if (hasBrowseViews && request.collectionView) {
    return <Layout><CollectionIndex collections={editorialCollections} addressWith={addressWith} pt={pt} /></Layout>
  }
  const offered = CATEGORIES.filter(({ key }) => key === category || stockedCategories.has(key)).map(item => ({ ...item, label: labelOf(item) }))
  if (!category && !hasSearch) return <Layout><CatalogueLanding categories={offered} pt={pt} /></Layout>

  const familyOptions = groups
    .filter(group => !group.productId && (category === 'lounge' ? EDITORIAL_COLLECTION_KEYS.has(group.key) : category === 'shade' || group.count > 1))
    .map(({ key, name }) => ({ value: key, label: (pt && portuguese().filterLabelsPt[key]) || productCollectionLabel({ collection: name }) }))
  const rangeOptions = kitchenCollections.map(({ key, label }) => ({ value: key, label }))
  const inPortuguese = ({ value, label }) => ({ value, label: (pt && portuguese().filterLabelsPt[value]) || label })
  const typeOptions = isKitchen || category === 'shade' ? [] : PRODUCT_CATEGORIES.find(({ key }) => key === category)?.types || []
  const productType = pt ? 'Tipo de produto' : 'Product type'
  const fields = [
    // The dining types have their own tabs.
    !dining && (typeOptions.length || type) && { key: 'type', label: productType, value: type, options: typeOptions.map(inPortuguese) },
    !builtIn && (subcategories.length > 1 || subcategory) && {
      key: 'subcat', label: ['lounge', 'dining'].includes(category) ? 'Material' : productType, value: subcategory,
      options: subcategories.map(({ key, label }) => inPortuguese({ value: key, label })),
    },
    !isKitchen && !isCollectionPage && (familyOptions.length > 1 || family || collection) && {
      key: collection ? 'collection' : 'family', label: category === 'shade' ? (pt ? 'Tipo de chapéu de sol' : 'Parasol type') : pt ? 'Coleção' : 'Collection',
      value: collection || family, options: familyOptions,
    },
    isKitchen && !builtIn && hasSearch && {
      key: 'collection', label: pt ? 'Gama' : 'Range', value: collection, options: rangeOptions,
    },
    (offersBrands || brand) && { key: 'brand', label: pt ? 'Marca' : 'Brand', value: brand, options: BRAND_OPTIONS },
  ].filter(Boolean)

  // Without a cover of its own, a collection opens with one of its own pieces in a setting, never with another collection.
  const banner = collection === 'bali' ? baliCollectionHero
    : isCollectionPage ? collectionCovers.get(collection) || products.map(ambientPhoto).find(Boolean) : selectedCategory?.banner
  const film = (category === 'lounge' || collection === 'florida') && !hasSearch ? COLLECTION_VIDEOS[collection] : null
  const poster = film ? `/videos/${film}-poster.jpg` : banner
  const showsBanner = !hasSearch && banner && (isCollectionPage || category === 'statues' || builtIn)
  const stillFilm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const compact = isCollectionPage && products.length <= 4 && !type && !subcategory && !family && !brand
  // A collection opens with its name beside the picture. Only a film above a longer list fills the page.
  const compactIntro = compact || (isCollectionPage && !film)
  const title = hasSearch ? 'Search results' : builtIn ? 'Built-in kitchens'
    : (isCollectionPage && groups.find(({ key }) => key === collection)?.name) || (pt && selectedCategory.ptLabel) || selectedCategory.title
  // The ready-made message to the showroom names the category in the language of the page.
  const categoryName = builtIn ? (pt ? 'Cozinhas de encastrar' : 'Built-in kitchens')
    : CATEGORY_TITLES[category]?.[pt ? 1 : 0] || (pt ? 'Mobiliário de exterior' : 'Outdoor furniture')
  const showBrand = hasSearch || isKitchen

  return (
    <Layout>
      {!hasSearch && <CategoryRail className="terrace-categories" aria-label={pt ? 'Mudar de categoria' : 'Switch category'}>
        {offered.map(({ key, label }) => <LocalizedLink key={key} aria-current={category === key ? 'page' : undefined} to={categoryAddress(key)}>{label}</LocalizedLink>)}
      </CategoryRail>}
      <main>
        <div className={compactIntro ? 'collection-compact-intro statvs-frame' : undefined}>
          {showsBanner && (
            <section className={`prod-banner ${isCollectionPage ? 'collection-hero-banner' : 'catalogue-category-banner'} ${compactIntro ? 'collection-hero-compact' : ''} ${['bali', 'florida', 'berlin'].map(key => (collection === key ? key + '-collection-hero' : '')).join(' ')}`}>
              {film && !stillFilm ? <LoopingFilm key={film} file={film} poster={poster} pt={pt} />
                : <StudioImage src={poster} srcSet={productSrcSet(poster)} sizes="(max-width: 760px) calc(100vw - 40px), 100vw" alt="" decoding="async" fetchPriority="high" style={{ objectFit: !film && banner === collectionCovers.get(collection) ? 'contain' : undefined, objectPosition: 'center' }} />}
            </section>
          )}
          <div className={`rd-page-head catalogue-results-heading ${hasBrowseViews ? 'catalogue-category-head' : ''} ${hasSearch ? 'search-head' : ''} ${isCollectionPage ? 'collection-page-head' : ''}`}>
            {isCollectionPage && EDITORIAL_COLLECTION_KEYS.has(collection) ? (
              <LocalizedLink className="statvs-text-link" to={addressWith({ collection: null, type: null, subcat: null, browse: 'collections' })}>{pt ? 'Voltar às coleções' : 'Back to collections'}</LocalizedLink>
            ) : <LocalizedLink className="rd-back-to-cats" to={collection && category ? categoryAddress(category) : '/products'}>
              <span aria-hidden="true">←</span> Products
            </LocalizedLink>}
            {hasBrowseViews && !dining && editorialCollections.length > 0 && <LocalizedLink className="statvs-text-link catalogue-collections-link" to={addressWith({ browse: 'collections' })}>{pt ? 'Explorar coleções' : 'Explore collections'}</LocalizedLink>}
            <h1 className="rd-title ff">{title}</h1>
            {builtIn && !hasSearch && <p className="rd-lede fs">Built-in outdoor kitchen solutions for seamless, permanent installations.</p>}
          </div>
        </div>

        <div className={`rd-products-layout ${isKitchen && !hasSearch ? 'kitchen-products-layout' : ''} ${isCollectionPage ? 'collection-products-layout' : ''} catalogue-results-layout`}>
          <section>
            {hasSearch && <ResultsSearch query={search} address={shownAddress} total={found.length} category={category} pt={pt}
              scopes={CATEGORIES.map(item => ({ key: item.key, label: labelOf(item), count: found.filter(product => getProductFacets(product).category === item.key).length })).filter(({ count }) => count > 0)}
              onSearch={text => updateQuery({ q: text })} onScope={key => goTo(categoryAddress(key), { keepPlace: true })} />}
            {!hasSearch && isKitchen && !builtIn && (
              <nav className="kitchen-ranges" data-no-translate aria-label={pt ? 'Gamas de cozinhas' : 'Kitchen ranges'}>
                {kitchenCollections.map(({ key, label, count }) => (
                  <LocalizedLink key={key} to={addressWith({ collection: key })}
                    aria-current={key === kitchenRange ? 'page' : undefined}>
                    <img {...kitchenCollectionPhotos[key]} sizes="33vw" loading="lazy" alt="" />
                    <span>{label}</span>
                    <small>{count} {pt ? 'módulos' : 'modules'}</small>
                  </LocalizedLink>
                ))}
              </nav>
            )}
            {kitchenRange && !hasSearch && (
              <LocalizedLink className="kitchen-all" to={addressWith({ collection: null })} data-no-translate>
                <span aria-hidden="true">←</span> {pt ? 'Ver todas as gamas' : 'All ranges'}
              </LocalizedLink>
            )}
            {/* Above the tabs: the toolbar has to follow them directly to share their line. */}
            <p className="sr-only" aria-live="polite" data-no-translate>{compact ? productCount(products.length, pt) : ''}</p>
            {dining && <CategoryRail data-no-translate className="dining-types" aria-label={pt ? 'Tipo de peça' : 'Piece type'}>
              {DINING_TYPES.map(([value, en, label]) => <LocalizedLink key={value}
                aria-current={value === type ? 'page' : undefined} to={addressWith({ type: value })}>{pt ? label : en}</LocalizedLink>)}
            </CategoryRail>}
            {!compact && <CatalogueToolbar fields={fields} count={products.length} hasSearch={hasSearch} hasWidths={isKitchen} pt={pt} sort={sort} view={view}
              onChange={changes => updateQuery({ ...(category && Object.hasOwn(changes, 'type') ? { cat: category } : {}), ...changes })} />}

            {hasSearch && offersCollection && (
              <section className="rd-collection-choice" aria-label={pt ? 'Coleção encontrada' : 'Matching collection'}>
                <LocalizedLink className="rd-collection-choice-card" to={foundCollection.path}>
                  {foundCollection.image && <StudioImage src={foundCollection.image} srcSet={productSrcSet(foundCollection.image)} sizes="(max-width: 640px) calc(100vw - 40px), 40vw" alt="" loading="lazy" decoding="async" />}
                  <div>
                    <span className="rd-kicker fs">Collection</span>
                    <h2 className="ff" data-no-translate>{foundCollection.name}</h2>
                    <p className="fs" data-no-translate>{productCount(foundCollection.count, pt)} · {pt ? 'Abrir coleção' : 'Open collection'}</p>
                  </div>
                </LocalizedLink>
              </section>
            )}
            {products.length ? (view === 'grid'
              ? <ProductGrid products={products} compact={compact} showBrand={showBrand} pt={pt} onPreview={setPreviewId} />
              : <ProductRows products={products} pt={pt} />)
              : hasSearch ? <EmptySearch query={search} pt={pt} />
              : <EmptyList category={category} categoryName={categoryName} collections={isKitchen ? rangeOptions : familyOptions} builtIn={builtIn} pt={pt}
                  unknownCollection={unknownRange || (isCollectionPage && !refineProductResults(allProducts, { category, collection }).length)}
                  filtered={fields.some(field => field.value && field.key !== 'collection')} />}
            {category === 'tables' && !hasSearch && !isCollectionPage && type !== 'side-table'
              && <SetTables sets={allProducts.filter(product => setsWithTable.has(product.id))} titleOf={item => titleOf(item, pt)} pt={pt} />}
          </section>
        </div>
        <QuickView products={products} openId={previewId} pt={pt} onOpen={setPreviewId} />
      </main>
    </Layout>
  )
}
