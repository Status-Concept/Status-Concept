import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import CatalogueLanding from '../components/catalogue/CatalogueLanding'
import CategoryRail from '../components/catalogue/CategoryRail'
import CollectionPage from '../components/catalogue/CollectionPage'
import { EmptyFilters, EmptyList, EmptySearch } from '../components/catalogue/EmptyResults'
import KitchenRanges, { featuredModules, kitchenCards } from '../components/catalogue/KitchenRanges'
import { ProductGrid, ProductRows, QuickView } from '../components/catalogue/ProductCards'
import ResultsSearch from '../components/catalogue/ResultsSearch'
import CatalogueToolbar from '../components/CatalogueToolbar'
import { capacityOf, withDiningSize } from '../data/diningCapacity'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import SetTables from '../components/SetTables'
import StudioImage from '../components/StudioImage'
import decorCategoryImg from '../assets/images/enhanced/category-decor-studio.webp'
import statuesCategoryImg from '../assets/images/enhanced/category-statues-studio.webp'
import { familySlug } from '../data/collectionNames'
import { portuguese } from '../utils/portuguese'
import { productCollectionLabel } from '../utils/productLabels'
import { BRANDS } from '../data/furnitureBrands'
import { kitchenHero } from '../data/kitchenHero'
import { kitchenRanges } from '../data/kitchenRanges'
import { publicSearchProducts as allProducts } from '../data/productCatalog'
import { CATEGORY_ALIASES, PRODUCT_CATEGORIES, getProductFacets } from '../data/productTaxonomy'
import { setsWithTable } from '../data/setTables'
import { categoryFromPath } from '../utils/categoryPaths'
import { enquiryPath } from '../utils/enquiryPath'
import { photographySrcSet, productSrcSet } from '../utils/imageVariants'
import { getLangFromPath, withLang } from '../utils/language'
import {
  JOINED_CATEGORIES, SUBCATEGORIES, collectionGroups, collectionPieces,
  expandProductCollection, joinCollections, refineProductResults, sortProducts, titleOf, typeNamed,
} from '../utils/productList'
import { productCount, productRoute, slug } from '../utils/productLinks'
import { productIdFromSlug } from '../utils/productSlugs'
import { asksForDiningSets, findResults } from '../utils/productSearch'
import { searchText } from '../utils/searchText'
import { CATEGORY_TITLES } from '../utils/siteMetadata'
import { withQuery } from '../utils/withQuery'

const VALID_CATEGORIES = PRODUCT_CATEGORIES.map(category => category.key)
const LEGACY_CATEGORY_TYPES = { daybed: 'daybed', coffee: 'coffee', side: 'side', bar: 'bar', puffs: 'pouf' }

const CATEGORIES = [
  { key: 'lounge', label: 'Lounge', chip: '/photography/category-lounge-v1-800.webp', chipSrcSet: photographySrcSet('category-lounge-v1'), title: 'Lounge' },
  { key: 'dining', label: 'Dining', chip: '/photography/category-dining-v1-800.webp', chipSrcSet: photographySrcSet('category-dining-v1'), title: 'Dining' },
  { key: 'tables', label: 'Coffee & side tables', chip: '/photography/category-coffee-tables-v1-800.webp', chipSrcSet: photographySrcSet('category-coffee-tables-v1'), title: 'Coffee & side tables' },
  { key: 'sunlounger', label: 'Sun loungers', chip: '/photography/category-sunloungers-v2-800.webp', chipSrcSet: photographySrcSet('category-sunloungers-v2'), title: 'Sun loungers & daybeds' },
  { key: 'shade', label: 'Shade solutions', chip: '/product-images/glatz/sombrano-s-plus/08.webp', title: 'Shade solutions' },
  { key: 'kitchen', label: 'Outdoor kitchens', chip: '/photography/category-kitchens-v1-800.webp', chipSrcSet: photographySrcSet('category-kitchens-v1'), banner: kitchenHero.src, title: 'Outdoor kitchens' },
  { key: 'decor', label: 'Accessories', ptLabel: 'Acessórios', chip: decorCategoryImg, title: 'Accessories' },
  { key: 'statues', label: 'Statues', chip: statuesCategoryImg, banner: statuesCategoryImg, title: 'Statues' },
]
// The names other lists and old links give to the same types.
const DINING_ALIASES = { 'bar-stool': 'bar', armchair: 'chair' }
// Sets of a table and its chairs are shown on Inspiration, where each leads to its pieces.
const DINING_SETS = new Set(['sets', 'set', 'dining-set'])
const SETS_PATH = '/images#dining'
const DINING_TYPES = [
  ['', 'All pieces', 'Todas'], ['chair', 'Chairs', 'Cadeiras'],
  ['table', 'Tables', 'Mesas'], ['bar', 'Bar chairs', 'Cadeiras altas'],
  ['bar-table', 'Bar tables', 'Mesas altas'],
]
// The lists with a tab for each of their types, in place of a filter.
const TYPE_TABS = {
  dining: DINING_TYPES,
  sunlounger: [['', 'All pieces', 'Todas'], ['sun-lounger', 'Sun loungers', 'Espreguiçadeiras'], ['day-bed', 'Daybeds', 'Camas de exterior']],
}

const BRAND_OPTIONS = BRANDS.map(name => ({ value: name.toLowerCase(), label: name }))

// A category is offered once the catalogue has a product for it.
const stockedCategories = new Set(allProducts.map(product => getProductFacets(product).category))

/** What the address asks for: the category, the filters, the search and the way to show them. */
function readRequest(pageCategory, params) {
  const read = name => params.get(name)?.trim().toLowerCase() || ''
  const cat = params.get('cat')
  const collection = familySlug(params.get('collection')?.trim() || '')
  const type = read('type') || (Object.hasOwn(LEGACY_CATEGORY_TYPES, cat) && LEGACY_CATEGORY_TYPES[cat]) || ''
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
  const { category, isKitchen, family, subcategory: requestedSubcategory, brand, builtIn, search, view, sort } = request
  const groups = collectionGroups(allProducts, category)
  const chosenId = productIdFromSlug(searchParams.get('piece'))
  // A direct piece link from a filtered list can belong to a family of one.
  const collection = request.collection || (chosenId && groups.find(group => group.pieces.some(piece => piece.id === chosenId))?.key) || ''
  const hasSearch = Boolean(search)
  const dining = category === 'dining' && !hasSearch && !collection
  // The dining list has a tab for each of its types. A type it does not know shows them all.
  const diningType = DINING_ALIASES[request.type] || request.type
  const type = !dining ? request.type : DINING_TYPES.some(([value]) => value === diningType) ? diningType : ''
  const typeTabs = hasSearch || collection ? undefined : TYPE_TABS[category]
  // Links from before the tabs name some types in other words.
  const chosenTab = dining ? type : typeNamed(type)
  const capacityFilter = dining && (!type || type === 'table')
  const seats = capacityFilter ? searchParams.get('seats') || '' : ''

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
    || refineProductResults(allProducts, { category, subcategory: key }).length > 0)
  const subcategory = subcategories.some(({ key }) => key === requestedSubcategory) ? requestedSubcategory : ''
  // A range also answers by its name, as links from the search had it.
  const kitchenRange = isKitchen && !builtIn ? kitchenRanges.find(({ key, label }) => [key, slug(label)].includes(collection))?.key : null
  const modular = isKitchen && !hasSearch && !builtIn
  const unknownRange = isKitchen && !builtIn && Boolean(collection) && !kitchenRange
  const inCollection = Boolean(collection) && !hasSearch && !isKitchen
  const pieces = inCollection ? collectionPieces(allProducts, collection, category) : []
  const selectedCategory = CATEGORIES.find(({ key }) => key === category)
  const labelOf = item => (pt && item.ptLabel) || item.label

  const { collection: foundCollection, found } = findResults(allProducts, search)
  const offersCollection = foundCollection
    && !(category || collection || family || subcategory || type)

  // The numbers of the categories are of the brand chosen, as the list is.
  const foundOfBrand = refineProductResults(found, { brand })

  const hasBrowseViews = ['lounge', 'dining', 'sunlounger'].includes(category) && !hasSearch && !collection
  const nothingToList = (!category && !hasSearch) || unknownRange
  const seatsOf = product => (product.diningSize ? [product.diningSize] : capacityOf(product)).map(size => String(size.seats))
  // The pieces of the list with one of the choices of the visitor changed.
  const piecesWith = (changed = {}) => {
    if (nothingToList) return []
    const chosen = { family: (isKitchen ? kitchenRange : collection || family) || '', subcategory, type, brand, seats, ...changed }
    const candidates = inCollection ? pieces : expandProductCollection(hasSearch ? found : allProducts, category === 'lounge' ? chosen.family : '')
    const within = inCollection ? {} : { category, collection: chosen.family, builtIn }
    const matches = refineProductResults(candidates, { ...within, subcategory: chosen.subcategory, type: chosen.type, brand: chosen.brand })
    return chosen.seats ? matches.filter(product => seatsOf(product).includes(chosen.seats)) : matches
  }
  const products = sortProducts(seats ? piecesWith().map(product => withDiningSize(product, seats)) : piecesWith(),
    { by: sort, hasSearch, category: typeTabs && category, pt })
  const capacities = capacityFilter ? [...new Set(piecesWith({ seats: '' }).flatMap(seatsOf))].sort((a, b) => a - b) : []
  // Only the options that leave something in the list, and the one in use, so it can be taken off.
  const withPieces = (name, options) => options.filter(({ value }) => value === { family: collection || family, subcategory, type, brand }[name]
    || piecesWith({ [name]: value }).length > 0)

  // A filter, a search or a tab asks for pieces. Without any, a collection is one card.
  const refined = hasSearch || Boolean(collection || family || type || subcategory || brand || seats)
  const entries = modular && sort === 'featured' ? featuredModules(products, kitchenRange)
    : joinCollections(products, refined ? null : category, groups, { by: sort, pt })
  const goTo = (path, state) => navigate(withLang(path, lang), { state })
  // This address with something changed. Everything else the visitor chose stays, the order and the view too.
  const addressWith = changes => {
    const params = new URLSearchParams(searchParams)
    if ('cat' in changes || 'type' in changes || 'q' in changes || 'collection' in changes) params.delete('seats')
    if (isKitchen && 'subcat' in changes) params.delete('type')
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    return withQuery('/products', params)
  }
  // The filters belong to one category; the order and the view chosen stay, and the brand too among the results of a search. Only the kitchens have widths.
  const categoryAddress = (key, keptBrand = null) => addressWith({
    cat: key, collection: null, piece: null, fabric: null, family: null, subcat: null, type: null, brand: keptBrand, mode: null, browse: null, ...(sort === 'width' && key !== 'kitchen' && { sort: null }),
  })
  // A filter keeps the visitor at the same place of the list. Another search starts at the top.
  const updateQuery = changes => goTo(addressWith(changes), { keepPlace: !('q' in changes) })

  // Old links with ?cat= move to the address of the category.
  const address = withLang(shownAddress, lang)
  if (!pageCategory && categoryFromPath(address.split('?')[0])) return <Navigate to={address} replace />
  const selectedPiece = pieces.some(piece => piece.id === chosenId)
  const standalone = !selectedPiece && pieces.length < 2 && allProducts.find(product => product.standalone && product.collection === collection)
  if (standalone) return <Navigate to={withLang(`/product/${standalone.id}`, lang)} replace />
  // A collection named without its category opens in the one of its first piece.
  if (!category && pieces.length > 1) return <Navigate to={withLang(addressWith({ cat: getProductFacets(pieces[0]).category }), lang)} replace />
  if (pieces.length === 1 && (!selectedPiece || !category)) return <Navigate to={withLang(productRoute(pieces[0]), lang)} replace />
  // A part of a name ("bora") or a family that is now in another ("bella-reclining") opens the collection it belongs to.
  const group = inCollection && pieces.length > 0 && (groups.find(({ key }) => key === collection) || groups.find(({ pieces: own }) => own.includes(pieces[0])))
  const groupName = group && productCollectionLabel({ collection: group.name }, pt)
  if (group && group.key !== collection) return <Navigate to={withLang(addressWith({ collection: group.key }), lang)} replace />
  // The page of all the collections is gone: each one is a card in its category.
  if (dining && DINING_SETS.has(request.type)) return <Navigate to={withLang(SETS_PATH, lang)} replace />
  if (searchParams.has('browse')) return <Navigate to={withLang(addressWith({ browse: null }), lang)} replace />
  const offered = CATEGORIES.filter(({ key }) => key === category || stockedCategories.has(key)).map(item => ({ ...item, label: labelOf(item) }))
  if (!category && !hasSearch) return <Layout><CatalogueLanding categories={offered} pt={pt} /></Layout>
  const categoryRail = !hasSearch && <CategoryRail className="terrace-categories" aria-label={pt ? 'Mudar de categoria' : 'Switch category'}>
    {offered.map(({ key, label }) => <LocalizedLink key={key} aria-current={category === key ? 'page' : undefined} to={categoryAddress(key)}>{label}</LocalizedLink>)}
  </CategoryRail>
  if (pieces.length && !type && !subcategory && !brand) return <Layout>
    {!selectedPiece && categoryRail}
    <CollectionPage id={collection} name={groupName} pieces={pieces} chosenId={chosenId} addressWith={addressWith}
      back={{ to: categoryAddress(category), label: labelOf(selectedCategory) }} pt={pt} />
  </Layout>

  const allFamilies = groups
    .filter(group => !group.productId && (category === 'shade' || group.here > 1))
    .map(({ key, name }) => ({ value: key, label: (pt && portuguese().filterLabelsPt[key]) || productCollectionLabel({ collection: name }) }))
  const familyOptions = withPieces('family', allFamilies)
  const allRanges = kitchenRanges.map(({ key, label }) => ({ value: key, label }))
  // Many frames have no material on record. The list then says how many pieces the filter leaves out for that.
  const unknownFrame = ['aluminium', 'teak'].includes(subcategory) && category !== 'kitchen'
    ? piecesWith({ subcategory: '' }).filter(product => !getProductFacets(product).materialFamilies.some(material => ['aluminium', 'teak'].includes(material))).length : 0
  const inPortuguese = ({ value, label }) => ({ value, label: (pt && portuguese().filterLabelsPt[value]) || label })
  const typeOptions = isKitchen || category === 'shade' || typeTabs ? [] : withPieces('type', PRODUCT_CATEGORIES.find(({ key }) => key === category)?.types || [])
  const materialOptions = withPieces('subcategory', subcategories.map(({ key, label }) => ({ value: key, label })))
  const brandOptions = withPieces('brand', BRAND_OPTIONS)
  const productType = pt ? 'Tipo de produto' : 'Product type'
  const fields = [
    (capacities.length > 0 || seats) && {
      key: 'seats', label: pt ? 'Lugares' : 'Seats', value: seats,
      options: capacities.map(value => ({ value, label: value + (pt ? ' lugares' : ' seats') })),
    },
    !typeTabs && (typeOptions.length || type) && { key: 'type', label: productType, value: type, options: typeOptions.map(inPortuguese) },
    !builtIn && (materialOptions.length > 1 || subcategory) && {
      key: 'subcat', label: ['lounge', 'dining'].includes(category) ? 'Material' : productType, value: subcategory,
      options: materialOptions.map(inPortuguese),
    },
    // Where the collections are cards of the list, they are not a filter too. One already in the address still shows.
    !isKitchen && !inCollection && (family || collection || (familyOptions.length > 1 && !JOINED_CATEGORIES.has(category))) && {
      key: collection ? 'collection' : 'family', label: category === 'shade' ? (pt ? 'Tipo de chapéu de sol' : 'Parasol type') : pt ? 'Coleção' : 'Collection',
      value: collection || family, options: familyOptions,
    },
    isKitchen && !builtIn && hasSearch && {
      key: 'collection', label: pt ? 'Gama' : 'Range', value: collection, options: withPieces('family', allRanges),
    },
    (brandOptions.length > 1 || brand) && { key: 'brand', label: pt ? 'Marca' : 'Brand', value: brand, options: brandOptions },
  ].filter(Boolean)

  const banner = !hasSearch && !inCollection && (category === 'statues' || builtIn) && selectedCategory?.banner
  const title = hasSearch ? 'Search results' : builtIn ? 'Built-in kitchens'
    : groupName || (pt && selectedCategory.ptLabel) || selectedCategory.title
  // The ready-made message to the showroom names the category in the language of the page.
  const categoryName = builtIn ? (pt ? 'Cozinhas de encastrar' : 'Built-in kitchens')
    : CATEGORY_TITLES[category]?.[pt ? 1 : 0] || (pt ? 'Mobiliário de exterior' : 'Outdoor furniture')
  const showBrand = hasSearch || isKitchen
  const foundHere = !category || found.some(product => getProductFacets(product).category === category)
  const toolbar = <CatalogueToolbar fields={fields} count={entries.length} withCollections={entries.some(entry => entry.pieces)} hasSearch={hasSearch} hasWidths={isKitchen} pt={pt} sort={sort} view={view}
    onChange={changes => updateQuery({ ...(category && Object.hasOwn(changes, 'type') ? { cat: category } : {}), ...changes })} />

  return (
    <Layout>
      {categoryRail}
      <main className={modular ? 'kitchen-index' : undefined}>
        {banner && <section className="prod-banner catalogue-category-banner">
          <StudioImage src={banner} srcSet={productSrcSet(banner)} sizes="(max-width: 760px) calc(100vw - 40px), 100vw" alt="" decoding="async" fetchPriority="high" />
        </section>}
        <div className={`rd-page-head catalogue-results-heading ${hasBrowseViews ? 'catalogue-category-head' : ''} ${hasSearch ? 'search-head' : ''} ${inCollection ? 'collection-page-head' : ''}`}>
          <LocalizedLink className="rd-back-to-cats" to={collection && category ? categoryAddress(category) : '/products'}>
            <span aria-hidden="true">←</span> Products
          </LocalizedLink>
          <h1 className="rd-title ff">{title}</h1>
          {builtIn && !hasSearch && <p className="rd-lede fs">Built-in outdoor kitchen solutions for seamless, permanent installations.</p>}
        </div>

        <div className={`rd-products-layout ${isKitchen && !hasSearch ? 'kitchen-products-layout' : ''} ${inCollection ? 'collection-products-layout' : ''} catalogue-results-layout`}>
          <section>
            {hasSearch && <ResultsSearch query={search} address={shownAddress} total={foundOfBrand.length} category={category} pt={pt}
              scopes={CATEGORIES.map(item => ({ key: item.key, label: labelOf(item), count: foundOfBrand.filter(product => getProductFacets(product).category === item.key).length })).filter(({ key, count }) => count > 0 || key === category)}
              onSearch={text => updateQuery({ q: text })} onScope={key => goTo(categoryAddress(key, brand || null), { keepPlace: true })} />}
            {/* The toolbar has to follow the tabs directly to share their line. */}
            {typeTabs && <CategoryRail data-no-translate className="type-tabs" aria-label={pt ? 'Tipo de peça' : 'Piece type'}>
              {typeTabs.map(([value, en, label]) => <LocalizedLink key={value}
                aria-current={value === chosenTab ? 'page' : undefined} to={addressWith({ type: value })}>{pt ? label : en}</LocalizedLink>)}
              {dining && <LocalizedLink to={SETS_PATH}>{pt ? 'Inspiração' : 'Inspiration'}</LocalizedLink>}
            </CategoryRail>}
            {modular ? <KitchenRanges range={kitchenRange} addressWith={addressWith} pt={pt}>{toolbar}</KitchenRanges> : toolbar}

            {unknownFrame > 0 && <p className="fs catalogue-unknown" data-no-translate>
              {pt ? `${unknownFrame === 1 ? 'Falta 1 peça' : `Faltam ${unknownFrame} peças`} nesta lista: ainda não temos registado o material da estrutura. ` : `${unknownFrame} ${unknownFrame === 1 ? 'piece is' : 'pieces are'} not in this list: we have no frame material on record. `}
              <LocalizedLink to={enquiryPath({ name: CATEGORY_TITLES[category] || ['Outdoor furniture', 'Mobiliário de exterior'], category })}>{pt ? 'Pergunte-nos' : 'Ask us'}</LocalizedLink>
            </p>}
            {asksForDiningSets(search) && <LocalizedLink data-no-translate className="statvs-text-link" to={SETS_PATH}>
              {pt ? 'Ver os conjuntos de jantar na Inspiração' : 'See the dining sets on Inspiration'}
            </LocalizedLink>}

            {hasSearch && offersCollection && (
              <section className="rd-collection-choice" aria-label={pt ? 'Coleção encontrada' : 'Matching collection'}>
                <LocalizedLink className="rd-collection-choice-card" to={foundCollection.path}>
                  {foundCollection.image && <StudioImage src={foundCollection.image} srcSet={productSrcSet(foundCollection.image)} sizes="(max-width: 640px) calc(100vw - 40px), 40vw" alt="" loading="lazy" decoding="async" />}
                  <div>
                    <span className="rd-kicker fs">Collection</span>
                    <h2 className="ff" data-no-translate>{productCollectionLabel({ collection: foundCollection.name }, pt)}</h2>
                    <p className="fs" data-no-translate>{productCount(foundCollection.count, pt)} · {pt ? 'Abrir coleção' : 'Open collection'}</p>
                  </div>
                </LocalizedLink>
              </section>
            )}
            {products.length ? (view === 'grid'
              ? <ProductGrid products={entries} showBrand={showBrand} addressWith={addressWith} pt={pt} onPreview={setPreviewId} kitchen={modular ? kitchenCards : undefined} />
              : <ProductRows products={entries} addressWith={addressWith} pt={pt} />)
              : hasSearch && found.length > 0 ? <EmptyFilters query={search} count={found.length} pt={pt}
                  onClear={() => updateQuery({ collection: null, family: null, subcat: null, type: null, brand: null, seats: null, mode: null, ...(!foundHere && { cat: null }) })} />
              : hasSearch ? <EmptySearch query={search} products={allProducts} pt={pt} />
              : <EmptyList category={category} categoryName={categoryName} collections={isKitchen ? allRanges : allFamilies} builtIn={builtIn} pt={pt}
                  unknownCollection={unknownRange || (inCollection && !pieces.length)}
                  filtered={fields.some(field => field.value && field.key !== 'collection')} />}
            {category === 'tables' && !hasSearch && !inCollection && type !== 'side-table'
              && <SetTables sets={allProducts.filter(product => setsWithTable.has(product.id))} titleOf={item => titleOf(item, pt)} pt={pt} />}
          </section>
        </div>
        <QuickView products={entries.filter(entry => !entry.pieces)} openId={previewId} pt={pt} onOpen={setPreviewId} />
      </main>
    </Layout>
  )
}
