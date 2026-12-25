import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import FabricImage from '../colour-preview/FabricImage'
import { framePreviews, productColourViews, settingFabrics } from '../colour-preview/targets'
import { baseFrames, offeredFrame } from '../colour-preview/variants'
import Layout from '../components/Layout'
import PageErrorBoundary from '../components/PageErrorBoundary'
import LocalizedLink from '../components/LocalizedLink'
import PhotoViewer from '../components/PhotoViewer'
import ProductBrand from '../components/ProductBrand'
import FrameOptions from '../components/product/FrameOptions'
import KitchenBanner from '../components/product/KitchenBanner'
import WithdrawnProduct from '../components/product/WithdrawnProduct'
import ProductActions from '../components/product/ProductActions'
import ProductFinishes from '../components/product/ProductFinishes'
import ProductPhotos from '../components/product/ProductPhotos'
import ProductSizes from '../components/product/ProductSizes'
import ProductTabs from '../components/product/ProductTabs'
import { dimensionColumns } from '../utils/dimensions'
import PhoneBar from '../components/product/PhoneBar'
import RelatedProducts from '../components/product/RelatedProducts'
import TableFinishes from '../components/TableFinishes'
import { diningPieces, photosOfPiece } from '../data/diningPieces'
import { finishLibrary } from '../data/fabrics'
import { fixedFrames } from '../data/fixedFrames'
import { brandsOf } from '../data/furnitureBrands'
import { kitchenCollectionPhotos } from '../data/kitchenHero'
import { SICILY_PARTS, sicilyPartNames } from '../data/sicilyModules'
import { movedProduct, pageProduct } from '../data/productPages'
import { finishName } from '../data/finishNames'
import { photoNotes, shortTexts, shownWith } from '../data/productTexts'
import { savedAs, savedView } from '../data/savedViews'
import { tableCaption, tableChoice } from '../data/tableFinishes'
import { useFavorites } from '../FavoritesContext'
import { enquiryPath, samplesPath } from '../utils/enquiryPath'
import { productSrcSet } from '../utils/imageVariants'
import { getLangFromPath, withLang } from '../utils/language'
import { portuguese } from '../utils/portuguese'
import { withQuery } from '../utils/withQuery'
import { getProductFacets } from '../data/productTaxonomy'
import { productAddress, productIdFromSlug } from '../utils/productSlugs'
import { CATEGORY_SLUGS } from '../utils/categoryPaths'
import { chosenFinishes, productGallery } from '../utils/productGallery'
import { productCollectionLabel } from '../utils/productLabels'
import { matchesFeature, relatedFeatures, relatedProducts } from '../utils/relatedProducts'
import { earlierSavedId, fabricCode, fabricFor, selectionLine, terraceItem } from '../utils/terrace'
import { siteAddress } from '../utils/siteAddress'
import { whatsappUrl } from '../utils/whatsapp'
import NotFound from './NotFound'
// The words under the small photographs are written here, before the picker that has the rest of these styles arrives.
import '../colour-preview/colour-preview.css'

const ProductColourPicker = lazy(() => import('../colour-preview/ProductColourPicker'))

const BERMUDA_NAMES = { left: 'Bermuda Left Lounge Chair', center: 'Bermuda Ottoman', right: 'Bermuda Right Lounge Chair' }

// One piece of a dining set, with the set's page as its address.
const pieceProduct = (id, piece, set) => ({
  id, category: 'dining', name: piece.name, ptName: piece.ptName, standalone: true,
  // Only the photographed finish; the others are previews of the whole set.
  images: [piece.img, ...photosOfPiece(piece, set.finishes?.[0].images || set.images)], image: piece.img, productType: piece.productType,
  copy: piece.originalPhotos ? [
    'Check finishes and individual availability.',
    'Confirme acabamentos e venda em separado.',
  ] : [
    'AI illustration. Check finishes and individual availability.',
    'Ilustração IA. Confirme acabamentos e venda em separado.',
  ],
})

function displayNameOf(product, part, pt) {
  if (product.id === 'sicily-modular-set' && sicilyPartNames[part]) return sicilyPartNames[part][pt ? 1 : 0]
  if (pt && product.ptName) return product.ptName
  return (product.id === 'bermuda-divano' && BERMUDA_NAMES[part]) || product.name
}

// The finishes page, opened on this piece with what is chosen here.
function bespokePath(id, { product, selection, table, finish, part }) {
  const encode = encodeURIComponent
  return '/fabric-library?piece=' + encode(id) + (sicilyPartNames[part] ? '&part=' + part : '') + (selection.fabric ? '&sample=' + encode(selection.fabric) : '')
    + (table ? '&top=' + table.top.code + (table.size ? '&size=' + encode(table.size.sku) : '') + '&material=base' : '')
    + (selection.frame && (table || finishLibrary.base.some(item => item.name === selection.frame)) ? '&frame=' + encode(selection.frame) : '')
    + (finish ? '&finish=' + finish.key + '&material=' + (product.sampleMaterial || 'rope') : '')
}

function ProductPage({ id, baseProduct }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isFavorite, toggleFavorite } = useFavorites()
  const pt = getLangFromPath(location.pathname) === 'pt'
  const params = new URLSearchParams(location.search)
  // The query of the last finish chosen. A second click can arrive before React renders the
  // first one, and building it from location.search would then undo the first choice.
  const latestSearch = useRef(location.search)
  useLayoutEffect(() => { latestSearch.current = location.search }, [location.search])
  const mainPhoto = useRef(null)

  const selectedPart = params.get('part')
  const requestedView = params.get('view')
  const requestedSize = params.get('size')
  // The Sicily set opens on all its modules together, as on its card, so its numbered views start one later.
  // That photograph has no fabric versions: with a fabric the page opens on the first module.
  const setFirst = id === 'sicily-modular-set' && !selectedPart ? 1 : 0
  // The picture this address opens on: a numbered view, one Sicily module, or the first.
  // An old link to a view that is no longer shown opens the same piece from another angle.
  const viewIndex = Number(requestedView) < (productColourViews[id]?.length || 0) ? Number(requestedView) : savedView(id, Number(requestedView))
  const partIndex = id === 'sicily-modular-set' ? Math.max(0, SICILY_PARTS.indexOf(selectedPart)) : 0
  const onModule = id === 'sicily-modular-set' && SICILY_PARTS.includes(selectedPart)
  const opensOnView = requestedView !== null && Number.isInteger(viewIndex) && viewIndex >= 0 && viewIndex < (productColourViews[id]?.length || 0)
  const openingImg = opensOnView ? viewIndex + setFirst : fabricFor(params.get('fabric')) ? partIndex + setFirst : partIndex
  const [activeImg, setActiveImg] = useState(openingImg)
  const [settingFailed, setSettingFailed] = useState(false)
  const [previewError, setPreviewError] = useState(false)
  const [activeTab, setActiveTab] = useState('specs')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [relatedFeature, setRelatedFeature] = useState(null)
  // Another address starts the page afresh. This happens while rendering, not in an effect:
  // an effect runs once the page is already on screen and would undo a click made by then.
  const addressOf = query => JSON.stringify([id, query.get('part'), query.get('view')])
  const address = addressOf(params)
  const [openedAddress, setOpenedAddress] = useState(address)
  // The one that a choice on this page has just written: the open tab stays.
  const [ownAddress, setOwnAddress] = useState(null)
  if (openedAddress !== address) {
    setOpenedAddress(address)
    setOwnAddress(null)
    setActiveImg(openingImg)
    setSettingFailed(false)
    setPreviewError(false)
    if (address !== ownAddress) {
      setActiveTab('specs')
      setLightboxOpen(false)
      setRelatedFeature(null)
    }
  }

  const pieces = diningPieces(id)
  const piece = pieces.find(item => item.part === selectedPart)
  const product = piece ? pieceProduct(id, piece, baseProduct) : baseProduct
  const choice = chosenFinishes(id, product, params)
  const { finish, photographedFinish, photographedFabric, photographedFrame, requestedFrame, selectedFabric } = choice
  const table = tableChoice(id, params)
  const gallery = productGallery({ id, product, baseProduct, piece, table, choice, params, settingFailed, setFirst, activeImg })
  const { active, images, originals, views, scenes, studioPhotos, studioPosition, studyView, onScene, inSetting, onWholeSet, onStudyPhoto, previewTarget, previewColour } = gallery
  const hasColourPreview = Boolean(previewTarget)
  const offersFrame = productColourViews[id] && !fixedFrames.has(id)
  const frameFinish = offeredFrame(id, requestedFrame)
  // The finish of the open photograph, when it can be shown in the others too.
  const shownFrame = !inSetting && !onWholeSet && !views[active].referenceOnly ? framePreviews[views[active].model?.key] : undefined

  const showPhoto = index => { setActiveImg(index); setPreviewError(false) }
  const goTo = path => navigate(withLang(path, pt ? 'pt' : 'en'))
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : goTo('/products'))
  const replaceSearch = query => {
    const search = withQuery('', query)
    if (search === latestSearch.current) return
    latestSearch.current = search
    setOwnAddress(addressOf(query))
    navigate({ search, hash: location.hash }, { replace: true, state: { ...location.state, keepPlace: true } })
  }
  // The size changes neither the photograph nor the open tab.
  const chooseSize = sku => {
    const query = new URLSearchParams(latestSearch.current)
    query.set('size', sku)
    replaceSearch(query)
  }
  const switchFinish = (key, value) => {
    const query = new URLSearchParams(latestSearch.current)
    if (value === query.get(key)) return
    query.set(key, value)
    if (key === 'finish' && id === 'lisbon-dining-armchair') {
      query.delete('finish-reference')
      const from = photographedFinish?.key
      const pair = from === 'white-brown-taupe' && value === 'white-brown-white'
      const reverse = from === 'white-brown-white' && value === 'white-brown-taupe'
      if ((pair && active === 1) || (reverse && active === 0)) {
        setActiveImg(pair ? 0 : 1) // both are the verified rear three-quarter view
      } else if (pair || reverse) {
        // These two finishes have no equivalent view for the current angle.
        query.set('finish-reference', from)
      } else {
        setActiveImg(0)
      }
    } else if (key === 'finish-reference') {
      query.delete('finish-reference')
      setActiveImg(0)
    } else if (key === 'fabric' && product.keepViewOnFabricChange) {
      query.delete('fabric-photos')
      if (choice.separateFabricPhotos) setActiveImg(0)
    } else {
      setActiveImg(0)
    }
    replaceSearch(query)
    if (window.innerWidth > 760 && window.innerWidth < 800 && (!table || mainPhoto.current?.getBoundingClientRect().bottom < 145)) {
      mainPhoto.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    }
  }
  // Lightbox, gallery and quote use the same choice, including after a refresh.
  const updatePreference = (key, value) => {
    const next = new URLSearchParams(latestSearch.current)
    if (value) next.set(key, value)
    else next.delete(key)
    if (!studyView && !inSetting && !onWholeSet && (active || selectedPart || next.has('view'))) next.set('view', String(studioPosition(active)))
    if (inSetting || onWholeSet) next.delete('view')
    replaceSearch(next)
  }
  const chooseFabric = colour => {
    if (studyView) setActiveImg(Math.max(0, originals.indexOf(studyView.model.original)))
    else if (inSetting || !studioPhotos.includes(originals[active])) setActiveImg(setFirst)
    updatePreference('fabric', colour ? fabricCode(colour.name) : '')
    setPreviewError(false)
  }
  const chooseFrame = name => {
    if (inSetting || !studioPhotos.includes(originals[active])) setActiveImg(setFirst)
    updatePreference('frame', name)
    setPreviewError(false)
  }
  const photoError = index => {
    if (product.settingImage && originals[index] === product.settingImage) {
      setSettingFailed(true)
      if (inSetting) setActiveImg(0)
    } else if (index === active && (views[index].framed || views[index].colour)) {
      updatePreference(views[index].framed ? 'frame' : 'fabric', '')
      setPreviewError(true)
    }
  }

  const displayName = displayNameOf(product, selectedPart, pt)
  const altOf = index => [piece && index ? (pt && baseProduct.ptName) || baseProduct.name : displayName, finish?.captions[pt ? 1 : 0], (pt ? 'Vista ' : 'View ') + (index + 1)].filter(Boolean).join(' · ')
  const viewName = image => (!product.settingImage ? ''
    : image === product.settingImage ? (pt ? 'Ambiente' : 'In setting')
    : scenes.includes(image) ? (pt ? 'Ilustração IA' : 'AI illustration') : (pt ? 'Estúdio' : 'Studio'))
  const photos = images.map((image, index) => ({ image, original: originals[index], view: views[index], alt: altOf(index), label: viewName(image) }))
  const branded = { id, part: piece?.part, category: product.category, supplier: product.supplier }
  const mainAlt = piece && active ? altOf(active) : displayName

  // Carry the product (and a sensible interest) into the enquiry form.
  const selectedSize = product.sizeOptions?.find(option => option.sku === requestedSize) || product.sizeOptions?.[0]
  const studioIndex = inSetting ? 0 : studioPosition(active)
  // The page of a Sicily module asks for that module, whichever photograph is open.
  const askedPhoto = onModule ? partIndex : inSetting ? 0 : active
  const configuration = table ? tableCaption(table)
    : finish?.captions || product.captions?.[studioIndex] || (previewTarget?.label && !onWholeSet && !onModule ? [previewTarget.label, previewTarget.ptLabel] : null)
  // What is written under the title is about the open photograph. One without a caption has none.
  const caption = originals[active] === product.settingImage ? product.settingCaption
    : inSetting || studioPhotos.includes(originals[active]) ? configuration : undefined
  // The showroom and the supplier know the kitchens by their English name.
  const kitchenReference = product.category === 'kitchen' && product.ptName ? product.name : undefined
  const selection = terraceItem({
    product, name: displayName, image: (table?.model.part && table.image) || piece?.img || finish?.images[0] || images[askedPhoto], top: table?.top.code, configuration, finish: finish?.key, part: selectedPart,
    view: onModule ? partIndex : productColourViews[id] ? savedView(id, studioIndex) : 0,
    colour: (onModule ? views[partIndex].colour : previewColour) || views[0].colour || (selectedFabric ? { name: selectedFabric } : undefined), frame: table?.frame.name || photographedFrame || (offersFrame && frameFinish), size: table?.size || selectedSize,
    reference: pt ? kitchenReference : undefined,
  })
  const entry = savedAs(selection, earlierSavedId({ product, part: selectedPart }, selection.id), isFavorite)
  // The form may be read in the other language, so it gets the text in both.
  const names = [false, true].map(inPt => selectionLine({ ...selection, name: displayNameOf(product, selectedPart, inPt), reference: inPt ? kitchenReference : undefined }, inPt, false))
  const enquiryName = names[pt ? 1 : 0]
  const page = productAddress(selection.route)
  const isFurniture = ['lounge', 'sunlounger', 'tables', 'dining'].includes(product.category)
  const samples = isFurniture ? samplesPath({ piece: id, part: selectedPart, fabric: selection.fabric, base: selection.frame, finish: finish?.key }) : ''
  const asked = { name: names, category: product.category, page }
  const proposalPath = enquiryPath(asked)
  const whatsapp = whatsappUrl((pt ? 'Olá STATVS, gostaria de receber uma proposta para: ' : 'Hello STATVS, please send me a proposal for: ') + enquiryName + '\n' + siteAddress(page, pt))

  const isKitchen = product.category === 'kitchen'
  const kitchenRange = product.collectionSlug || location.state?.product?.collection
  const kitchenPhoto = isKitchen && kitchenCollectionPhotos[kitchenRange]
  const allRelated = relatedProducts(product, selectedPart)
  const related = allRelated.filter(item => !relatedFeature || matchesFeature(item, relatedFeature)).slice(0, 6)
  const collection = productCollectionLabel(product, pt)
  const kicker = product.category === 'shade' ? collection
    : pt ? `${isKitchen ? 'Gama' : 'Coleção'} ${collection}` : `${collection} ${isKitchen ? 'Range' : 'Collection'}`
  // A parasol lists the classes of its fabrics where other products list colours.
  const fabricClasses = product.colors?.length && product.colors.every(({ name }) => /^Class \d$/.test(name)) && product.colors.map(({ name }) => name.slice(6)).reverse()
  const frames = product.photosByFrame && <FrameOptions pt={pt} names={Object.keys(product.photosByFrame)}
    selected={photographedFrame} photographed studies={product.studyFrames} onChange={name => switchFinish('frame', name)} />
  // The small picture beside the button on phones, once there is a choice to see.
  const showsChoice = photographedFrame || photographedFabric || finish || table
    || (hasColourPreview && (studyView ? onStudyPhoto && Boolean(previewColour) : !previewTarget.sampleOnly && !product.sampleOnly && !inSetting))
  // Always on the page: a screen reader only speaks a change in a region it already knows.
  const news = [
    photographedFabric && !previewColour && `${pt ? 'Tecido na fotografia' : 'Photographed fabric'}: ${photographedFabric.replace('Lead Chine', 'Lead Chiné')}`,
    onScene && (pt ? 'Ilustração IA de ambiente' : 'AI illustration of a setting'),
    settingFailed && (pt ? 'A fotografia de ambiente está indisponível.' : 'The setting photo is unavailable.'),
    relatedFeature && (related.length === 1 ? (pt ? '1 recomendação' : '1 recommendation')
      : `${related.length} ${pt ? 'recomendações' : 'recommendations'}`),
  ].filter(Boolean).join('. ')

  return (
    <Layout>
      <div className="rd-detail-topbar">
        <button type="button" className="rd-detail-back" onClick={goBack}>
          <span aria-hidden="true">←</span>
          <span data-no-translate>{pt ? 'Voltar' : 'Back'}</span>
        </button>
      </div>

      <main>
      <p className="sr-only" aria-live="polite" data-no-translate>{news}</p>
      <div className="rd-detail-layout">
        <ProductPhotos photos={photos} active={active} activeImg={activeImg} piece={`${id} ${selectedPart}`} pt={pt} mainAlt={mainAlt} mainPhoto={mainPhoto}
          className={product.copy || piece ? ' catalogue-gallery' : hasColourPreview && !studyView ? ' colour-preview-gallery' : ''}
          onSelect={showPhoto} onOpen={index => { setActiveImg(index); setLightboxOpen(true) }} onError={photoError} />

        <aside className="rd-product-panel">
          {product.tag && <span className={`tag ${product.tag === 'New' ? 'tag-new' : 'tag-popular'}`}>{product.tag}</span>}
          {!product.standalone && !pieces.length && <span className="rd-kicker fs" data-no-translate>{kicker}</span>}
          <h1 className="rd-title ff" data-no-translate style={{ color: 'var(--text-dark)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400 }}>{displayName}</h1>
          {brandsOf(branded).length > 0 && <p className="product-brand fs"><span className="sr-only" data-no-translate>{pt ? 'Marca: ' : 'Brand: '}</span><ProductBrand product={branded} pt={pt} /></p>}
          {table && <TableFinishes choice={table} pt={pt} onChange={switchFinish} />}
          {pieces.length > 0 && <nav className="piece-picker" data-no-translate aria-label={pt ? 'Peças do conjunto' : 'Set components'}>
            {pieces.map(item => <LocalizedLink key={item.part} to={item.route} aria-current={piece === item ? 'page' : undefined}>
              {item.part === 'chair' ? (pt ? 'Cadeira' : 'Chair') : (pt ? 'Mesa' : 'Table')}
            </LocalizedLink>)}
            <LocalizedLink to={'/product/' + id} aria-current={!piece ? 'page' : undefined}>{pt ? 'Conjunto' : 'Full set'}</LocalizedLink>
          </nav>}
          {product.copy && <ProductFinishes product={product} choice={choice} frames={frames} showFabricName={photographedFabric && !previewColour} samplesPath={hasColourPreview ? '' : samples} pt={pt} onChange={switchFinish} />}
          {product.captions && caption && <p className="configuration-caption" data-no-translate>{caption[pt ? 1 : 0]}</p>}
          {product.tagline && !shortTexts[id] && !product.copy && !product.captions && (pt && portuguese().ptTaglines[product.id]
            ? <p className="rd-lede fs" data-no-translate>{portuguese().ptTaglines[product.id]}</p>
            : <p className="rd-lede fs">{product.tagline}</p>)}
          {shortTexts[id] && <p className="rd-lede fs" data-no-translate>{shortTexts[id][pt ? 1 : 0]}</p>}
          {shownWith[id] && <p className="rd-lede fs" data-no-translate>{pt
            ? `Na fotografia há também ${shownWith[id][1]}. Pergunte ao showroom o que está incluído.`
            : `Shown with ${shownWith[id][0]}. Ask the showroom what is included.`}</p>}
          {photoNotes[id] && <p className="rd-lede fs" data-no-translate>{photoNotes[id][pt ? 1 : 0]}</p>}
          {onScene && <p className="rd-lede fs" data-no-translate>{pt
            ? 'Ilustração IA de ambiente, criada a partir da fotografia do produto. Confirme a peça e os acabamentos no showroom.'
            : 'AI illustration of a setting, made from the product photograph. Check the piece and finishes in the showroom.'}</p>}
          {product.publishedCorrection && originals[active] !== product.settingImage && <p className="rd-lede fs">{pt
            ? 'Ilustração IA. Confirme o modelo e os acabamentos com a nossa equipa.'
            : 'AI illustration. Please confirm the model and finishes with our team.'}</p>}

          {hasColourPreview ? <PageErrorBoundary fallback={<p className="colour-studio-note" data-no-translate>{pt
            ? 'Não foi possível carregar as cores. Verifique a ligação e recarregue a página.' : 'The colours could not be loaded. Check your connection and reload the page.'}</p>}><Suspense fallback={null}>
            <ProductColourPicker settingFabric={settingFabrics[id]} photoFabric={product.photoFabrics?.[studioIndex]} sampleOnly={!studyView && Boolean(product.sampleOnly || previewTarget.sampleOnly)} otherView={Boolean(studyView) && !onStudyPhoto} model={previewTarget} selected={previewColour} pt={pt} inSetting={inSetting} samplesPath={samples} onChange={chooseFabric} />
          </Suspense></PageErrorBoundary> : fabricClasses ? <p className="rd-fabric-classes fs" data-no-translate><span>{pt ? 'Classe do tecido' : 'Fabric class'}</span>
            {fabricClasses.map(number => (pt ? 'Classe ' : 'Class ') + number).join(' · ')}</p>
          : Boolean(product.colors?.length) && <div className="rd-swatch-row" role="group" aria-label={pt ? 'Cores e acabamentos' : product.colorLabel || 'Colours'}>
            {product.colors.map(colour => (
              <div key={colour.name} title={finishName(colour.name, pt)} data-no-translate>
                <div className="rd-swatch" style={{ background: colour.hex }} />
                <span className="fs" style={{ display: 'block', marginTop: 8, fontSize: 12, color: 'var(--sand-d)', textAlign: 'center' }}>{finishName(colour.name, pt)}</span>
              </div>
            ))}
          </div>}
          {productColourViews[id] && !hasColourPreview && <p className="colour-studio-note">{pt ? 'Esta vista ainda não tem pré-visualização de cor. Selecione uma vista preparada na galeria.' : 'Colour preview is not prepared for this view yet. Select a prepared gallery view.'}</p>}
          {offersFrame && <FrameOptions pt={pt} names={baseFrames} selected={frameFinish} shown={shownFrame} onChange={chooseFrame} />}
          {!product.copy && frames}
          {settingFailed && <p data-no-translate>{pt ? 'A fotografia de ambiente está indisponível.' : 'The setting photo is unavailable.'}</p>}
          {previewError && <p role="alert">{pt ? 'Não foi possível carregar esta cor. Mostramos o original.' : 'This colour could not load. Showing the original.'}</p>}

          {product.sizeOptions?.length > 0 && <ProductSizes options={product.sizeOptions} selected={selectedSize} pt={pt} onChange={chooseSize} />}
          {!piece && !product.fixedFinishes && isFurniture
            && <LocalizedLink data-no-translate className="bespoke-entry" to={bespokePath(id, { product, selection, table, finish, part: selectedPart })}>
              {pt ? 'Explorar acabamentos por medida' : 'Explore bespoke finishes'}
            </LocalizedLink>}
          <ProductActions saved={isFavorite(entry.id)} onSave={() => toggleFavorite(entry)} proposalPath={proposalPath} piece={asked} enquiryName={enquiryName} page={page} whatsapp={whatsapp} pt={pt} />
          {!dimensionColumns(product).length && !product.sizeOptions?.length && <LocalizedLink data-no-translate className="dimension-request" to={proposalPath + '&dimensions=1'}>{pt ? 'Pedir medidas' : 'Ask for dimensions'}</LocalizedLink>}
          <ProductTabs product={product} displayName={displayName} pt={pt} active={activeTab} onChange={setActiveTab} />
        </aside>
      </div>

      {product.heroVideo && (
        <details className="catalogue-product-film">
          <summary>{pt ? 'Ver o vídeo' : 'Watch the video'}</summary>
          <video controls playsInline preload="none" aria-label={pt ? `Vídeo: ${displayName}` : `Video: ${displayName}`} poster={product.heroVideoPoster}>
            <source src={product.heroVideo} type="video/mp4" />
          </video>
        </details>
      )}
      {kitchenPhoto && <KitchenBanner photo={kitchenPhoto} name={product.collection} range={kitchenRange} pt={pt} />}
      <RelatedProducts title={isKitchen || product.id === 'sicily-modular-set' ? 'Pieces that work together' : 'You may also like'} items={related}
        features={relatedFeatures(product, allRelated, pt)} feature={relatedFeature} pt={pt} onFeature={setRelatedFeature} allPath={CATEGORY_SLUGS[getProductFacets(product).category] ? '/products?cat=' + getProductFacets(product).category : '/products'} />
      </main>

      {<PhoneBar saved={isFavorite(entry.id)} onSave={() => toggleFavorite(entry)} proposalPath={proposalPath} whatsapp={whatsapp} pt={pt}>
        {showsChoice &&
          <button type="button" className="finish-preview" aria-label={pt ? 'Ampliar pré-visualização' : 'Enlarge preview'} onClick={() => setLightboxOpen(true)}>
            <FabricImage view={views[active]} src={images[active]} srcSet={productSrcSet(images[active])} sizes="78px" alt="" />
          </button>}
      </PhoneBar>}

      {lightboxOpen && (
        <PhotoViewer pt={pt} label={displayName} count={images.length} index={active}
          onSelect={showPhoto}
          onClose={() => setLightboxOpen(false)}
          caption={<div className="viewer-name">{displayName}</div>}>
          <FabricImage key={active} view={views[active]} src={images[active]} alt={mainAlt} onError={() => photoError(active)} />
        </PhotoViewer>
      )}
    </Layout>
  )
}

export default function ProductDetail() {
  const { pathname, search } = useLocation()
  const { id: slug } = useParams()
  const id = productIdFromSlug(slug)
  const moved = movedProduct(slug, search)
  if (moved) return <Navigate to={withLang(moved, getLangFromPath(pathname))} replace />
  const baseProduct = pageProduct(id)
  if (!baseProduct) return <NotFound />
  return baseProduct.withdrawn ? <WithdrawnProduct product={baseProduct} pt={getLangFromPath(pathname) === 'pt'} /> : <ProductPage id={id} baseProduct={baseProduct} />
}
