import { useLayoutEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import FabricImage from '../colour-preview/FabricImage'
import { framePreviews, productColourViews, settingFabrics } from '../colour-preview/targets'
import { baseFrames, offeredFrame } from '../colour-preview/variants'
import { CollectionStrip } from '../components/CollectionFabrics'
import Layout from '../components/Layout'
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
import SicilyPlan from '../components/product/SicilyPlan'
import { dimensionColumns } from '../utils/dimensions'
import PhoneBar from '../components/product/PhoneBar'
import RelatedProducts from '../components/product/RelatedProducts'
import RopeOptions from '../components/product/RopeOptions'
import TableFinishes from '../components/TableFinishes'

import { fabricLabel, fabricTitle, finishLibrary } from '../data/fabrics'
import { fixedFrames } from '../data/fixedFrames'
import { brandsOf } from '../data/furnitureBrands'
import { kitchenCollectionPhotos } from '../data/kitchenHero'
import { SICILY_PARTS, sicilyIds, sicilyPartNames } from '../data/sicilyModules'
import { movedProduct, pageProduct } from '../data/productPages'
import { finishName } from '../data/finishNames'
import { photoNotes, shortTexts, shownWith } from '../data/productTexts'
import { savedAs, savedView } from '../data/savedViews'
import { tableCaption, tableChoice } from '../data/tableFinishes'
import { useFavorites } from '../FavoritesContext'
import { fabricVariants } from '../utils/collectionFabrics'
import { detailCollection } from '../utils/detailCollection'
import { enquiryPath, samplesPath } from '../utils/enquiryPath'
import { productSrcSet } from '../utils/imageVariants'
import { getLangFromPath, withLang } from '../utils/language'
import { hasFixedPresentation } from '../utils/hasFixedPresentation'
import { portuguese } from '../utils/portuguese'
import { withQuery } from '../utils/withQuery'
import { getProductFacets } from '../data/productTaxonomy'
import { productAddress, productIdFromSlug } from '../utils/productSlugs'
import { CATEGORY_SLUGS } from '../utils/categoryPaths'
import { chosenFinishes, onFirstSize, productGallery } from '../utils/productGallery'
import { parasolPhoto } from '../data/approvedWhitePhotos'
import { photoDescriptions } from '../utils/photoDescriptions'
import { productCollectionLabel } from '../utils/productLabels'
import { matchesFeature, relatedFeatures, relatedProducts } from '../utils/relatedProducts'
import { earlierSavedId, editableProduct, fabricCode, fabricFor, selectionLine, terraceItem } from '../utils/terrace'
import { terraceArc } from '../utils/terraceArc'
import { siteAddress } from '../utils/siteAddress'
import { whatsappUrl } from '../utils/whatsapp'
import NotFound from './NotFound'
// Comes with the page: when it loaded apart, the buttons under it moved down once it arrived.
import ProductColourPicker from '../colour-preview/ProductColourPicker'
import '../components/product/detail-fabrics.css'

const BERMUDA_NAMES = { left: 'Bermuda Left Lounge Chair', center: 'Bermuda Ottoman', right: 'Bermuda Right Lounge Chair' }


function displayNameOf(product, part, pt) {
  if (product.id === 'sicily-modular-set' && sicilyPartNames[part]) return sicilyPartNames[part][pt ? 1 : 0]
  if (pt && product.ptName) return product.ptName
  return (product.id === 'bermuda-divano' && BERMUDA_NAMES[part]) || product.name
}

// The finishes page, opened on this piece with what is chosen here.
function bespokePath(id, { product, selection, table, finish, part, view }) {
  const encode = encodeURIComponent
  return '/fabric-library?piece=' + encode(id) + (sicilyPartNames[part] ? '&part=' + part : view ? '&view=' + view : '') + (selection.fabric ? '&sample=' + encode(selection.fabric) : '')
    + (table ? '&top=' + table.top.code + (table.size ? '&size=' + encode(table.size.sku) : '') + '&material=base' : '')
    + (selection.frame && (table || finishLibrary.base.some(item => item.name === selection.frame)) ? '&frame=' + encode(selection.frame) : '')
    + (selection.rope ? '&rope=' + encode(selection.rope) : '')
    + (finish ? '&finish=' + finish.key + (product.sampleMaterial ? '&material=' + product.sampleMaterial : '') : '')
}

function ProductPage({ id, product }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isFavorite, toggleFavorite, favorites, replaceChoice } = useFavorites()
  const [editFailed, setEditFailed] = useState(false)
  const pt = getLangFromPath(location.pathname) === 'pt'
  const params = new URLSearchParams(location.search)
  // The query of the last finish chosen. A second click can arrive before React renders the
  // first one, and building it from location.search would then undo the first choice.
  const latestSearch = useRef(location.search)
  useLayoutEffect(() => { latestSearch.current = location.search }, [location.search])
  const mainPhoto = useRef(null)

  const part = params.get('part')
  const selectedPart = id === 'sicily-modular-set' && !SICILY_PARTS.includes(part) ? null : part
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
  const openingImg = onModule ? partIndex : opensOnView ? viewIndex + setFirst : fabricFor(params.get('fabric')) ? setFirst : 0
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


  const choice = chosenFinishes(id, product, params)
  const { look, lookChoice, finish, photographedFinish, photographedFabric, photographedFrame, requestedFrame, selectedFabric } = choice
  const table = tableChoice(id, params)
  // A size may have measurements of its own, or none that are known.
  const measured = finish?.dims ? { ...product, dims: finish.dims, seats: finish.seats } : product
  const gallery = productGallery({ id, product, table, choice, params, settingFailed, setFirst, activeImg })
  const { active, images, originals, views, scenes, studioPhotos, studioPosition, studyView, inSetting, onWholeSet, onStudyPhoto, onLookPhoto, previewTarget, previewColour } = gallery
  // The cover and setting of the complete Sicily set have no fabric versions.
  // A numbered studio view or a link to a specific module does.
  const needsPiece = Boolean(setFirst && (onWholeSet || inSetting))
  const modulePart = onModule ? selectedPart : setFirst && !needsPiece ? SICILY_PARTS[studioPosition(active)] : undefined
  const hasColourPreview = Boolean(previewTarget && !needsPiece)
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
  // The size changes neither the photograph nor the open tab. The white picture of a parasol comes and goes
  // with the first size, at the start of the gallery, so the others move one place.
  const chooseSize = sku => {
    const white = parasolPhoto(id)
    const [before, after] = [originals.includes(white), onFirstSize(product, sku)]
    if (white && before !== after) setActiveImg(after ? active + 1 : Math.max(0, active - 1))
    const query = new URLSearchParams(latestSearch.current)
    query.set('size', sku)
    replaceSearch(query)
  }
  // When the gallery is above the picker, bring it back into view without
  // moving focus or scrolling the fabric choices behind the mobile toolbar.
  const revealFabric = () => {
    const photo = mainPhoto.current
    if (window.innerWidth >= 800 || !photo || photo.getBoundingClientRect().top >= 0) return
    const picker = photo.closest('.rd-detail-layout')?.querySelector('.fabric-picker')
    const smooth = window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    picker?.scrollIntoView?.({ block: 'end', behavior: smooth ? 'smooth' : 'instant' })
  }
  const switchFinish = (key, value) => {
    const query = new URLSearchParams(latestSearch.current)
    if (key === 'fabric') revealFabric()
    if (value === query.get(key)) {
      if (key === 'fabric' && inSetting) setActiveImg(0)
      return
    }
    query.set(key, value)
    if (key === 'finish' && id === 'lisbon-dining-armchair') {
      // The second photograph of these two is the same rear view.
      const pair = ['white-brown-taupe', 'white-brown-white']
      setActiveImg(active === 1 && pair.includes(photographedFinish?.key) && pair.includes(value) ? 1 : 0)
    } else {
      if (key === 'fabric') query.delete('fabric-photos')
      setActiveImg(0)
    }
    replaceSearch(query)
    if (key !== 'fabric' && window.innerWidth > 760 && window.innerWidth < 800 && (!table || mainPhoto.current?.getBoundingClientRect().bottom < 145)) {
      mainPhoto.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    }
  }
  // Lightbox, gallery and quote use the same choice, including after a refresh.
  const updatePreference = (key, value) => {
    const next = new URLSearchParams(latestSearch.current)
    if (value) next.set(key, value)
    else next.delete(key)
    // A piece shown in other colours has them on its first photograph: no view to remember.
    if (!studyView && (!look || look.onView) && !inSetting && !onWholeSet && (active || selectedPart || next.has('view'))) next.set('view', String(onModule ? partIndex : studioPosition(active)))
    if (inSetting || onWholeSet) next.delete('view')
    replaceSearch(next)
  }
  const chooseFabric = colour => {
    revealFabric()
    if (onModule) setActiveImg(partIndex)
    // With another metal or rope open, the photograph of the fabrics is the second one where they differ.
    else if (studyView) setActiveImg(colour && look && look.original !== studyView.model.original && (lookChoice.frame || lookChoice.rope) ? 1 : 0)
    else if (inSetting || !studioPhotos.includes(originals[active])) setActiveImg(setFirst)
    updatePreference('fabric', colour ? fabricCode(colour.name) : '')
    setPreviewError(false)
  }
  const chooseFrame = name => {
    if (inSetting || !studioPhotos.includes(originals[active])) setActiveImg(setFirst)
    updatePreference('frame', name)
    setPreviewError(false)
  }
  // The colours of the metal and the rope are shown on the first photograph.
  const chooseLook = (key, name) => {
    setActiveImg(0)
    updatePreference(key, name)
    setPreviewError(false)
  }
  const photoError = index => {
    if (product.settingImage && originals[index] === product.settingImage) {
      setSettingFailed(true)
      if (inSetting) setActiveImg(0)
    } else if (index === active && (views[index].framed || views[index].colour)) {
      updatePreference(views[index].framed ? (lookChoice.rope ? 'rope' : 'frame') : 'fabric', '')
      setPreviewError(true)
    }
  }

  const chosenColour = needsPiece ? undefined : (onModule ? views[partIndex].colour : previewColour) || views[0].colour || (selectedFabric ? { name: selectedFabric } : undefined)
  const nameFor = inPt => fabricTitle(displayNameOf(product, selectedPart, inPt), chosenColour?.name)
  const displayName = nameFor(pt)
  const alts = photoDescriptions(images, { scenes, setting: product.settingImage, pt })
  const altOf = index => [displayName, finish?.captions[pt ? 1 : 0], alts[index]].filter(Boolean).join(' · ')
  const viewName = image => (!product.settingImage || scenes.includes(image) ? ''
    : image === product.settingImage ? (pt ? 'Ambiente' : 'In setting') : (pt ? 'Estúdio' : 'Studio'))
  const photos = images.map((image, index) => ({ image, original: originals[index], view: views[index], alt: altOf(index), label: viewName(image) }))
  const branded = { id, category: product.category, supplier: product.supplier }

  // Carry the product (and a sensible interest) into the enquiry form.
  const selectedSize = product.sizeOptions?.find(option => option.sku === requestedSize) || product.sizeOptions?.[0]
  const studioIndex = inSetting ? 0 : studioPosition(active)
  // The page of a Sicily module asks for that module, whichever photograph is open.
  const askedPhoto = onModule ? partIndex : inSetting ? 0 : active
  // On the page of the whole set, the photograph of a module asks for that module, as the module's own page does.
  const askedPart = selectedPart || modulePart
  const askedName = inPt => (askedPart === selectedPart ? nameFor(inPt) : fabricTitle(displayNameOf(product, askedPart, inPt), chosenColour?.name))
  const askedView = askedPart ? Math.max(0, SICILY_PARTS.indexOf(askedPart)) : productColourViews[id] ? savedView(id, studioIndex) : 0
  const configuration = table ? tableCaption(table)
    : finish?.captions || product.captions?.[studioIndex] || (previewTarget?.label && !needsPiece && !modulePart ? [previewTarget.label, previewTarget.ptLabel] : null)
  // What is written under the title is about the open photograph. One without a caption has none.
  const [noteEn, notePt, notedPhoto] = photoNotes[id] || []
  const photoNote = (!notedPhoto || originals.includes(notedPhoto)) && (pt ? notePt : noteEn)
  const caption = originals[active] === product.settingImage ? product.settingCaption
    : inSetting || studioPhotos.includes(originals[active]) ? configuration : undefined
  // The showroom and the supplier know the kitchens by their English name.
  const kitchenReference = product.category === 'kitchen' && product.ptName ? product.name : undefined
  const selection = terraceItem({
    product, name: askedName(pt), image: table?.image || (!views[0].colour && !views[0].framed && finish?.images[0]) || images[askedPhoto], top: table?.top.code, configuration, finish: finish?.key, part: askedPart, view: askedView,
    colour: chosenColour, frame: table?.frame.name || lookChoice.frame || photographedFrame || (offersFrame && frameFinish), rope: lookChoice.rope, size: table?.size || selectedSize,
    reference: pt ? kitchenReference : undefined,
  })
  const entry = savedAs(selection, earlierSavedId({ product, part: askedPart }, selection.id), isFavorite)
  const saved = isFavorite(entry.id)
  const editing = replaceChoice && favorites.find(item => item.id === location.state?.editChoice && editableProduct(item) === id)
  const duplicate = editing && saved && entry.id !== editing.id
  const saveButton = useRef(null)
  const pendingEdit = useRef(null)
  useLayoutEffect(() => {
    const pending = pendingEdit.current
    if (!pending) return
    pendingEdit.current = null
    if (pending.search === location.search && pending.id === editing?.id) saveButton.current?.click()
  }, [location.search, editing?.id])
  // The photograph of a module, on the page of the set: the list will name that module instead, so the page says so.
  const becomes = editing && setFirst && askedPart && entry.name
  const editActions = editing && <div className="edit-choice" data-no-translate>
    {needsPiece && <p>{pt ? 'Está guardado o conjunto completo. Para guardar só um módulo, abra a fotografia dele.' : 'The complete set is saved. To save one module only, open its photograph.'}</p>}
    {becomes && <p role="status">{pt ? 'Fica guardado: ' : 'This will save: '}{becomes}</p>}
    <button ref={saveButton} className="cb cg" type="button" disabled={duplicate} onClick={() => {
      // A rapid second click can precede the router's render of the new choice.
      if (latestSearch.current !== location.search) {
        pendingEdit.current = { search: latestSearch.current, id: editing.id }
        return
      }
      if (replaceChoice(editing.id, selection)) goTo('/favorites')
      else setEditFailed(true)
    }}>{pt ? 'Guardar alterações' : 'Save changes'}</button>
    <LocalizedLink to="/favorites">{pt ? 'Cancelar' : 'Cancel'}</LocalizedLink>
    {duplicate && <p role="status">{pt ? 'Esta opção já está no seu terraço.' : 'This option is already on your terrace.'}</p>}
    {editFailed && <p role="alert">{pt ? 'A lista mudou. Volte ao seu terraço.' : 'The list has changed. Return to My Terrace.'}</p>}
  </div>
  const save = event => {
    toggleFavorite(entry)
    terraceArc(event.currentTarget, saved, mainPhoto.current, active)
  }
  // The form may be read in the other language, so it gets the text in both.
  const names = [false, true].map(inPt => selectionLine({ ...selection, name: askedName(inPt), reference: inPt ? kitchenReference : undefined }, inPt, false))
  const enquiryName = names[pt ? 1 : 0]
  const page = productAddress(selection.route)
  const isFurniture = ['lounge', 'sunlounger', 'tables', 'dining'].includes(product.category)
  const samples = isFurniture ? samplesPath({ piece: id, part: askedPart, view: askedPart ? undefined : askedView, fabric: selection.fabric, base: selection.frame, finish: finish?.key }) : ''
  const asked = { name: names, category: product.category, page }
  const proposalPath = enquiryPath(asked)
  const whatsapp = whatsappUrl((pt ? 'Olá STATVS, gostaria de receber uma proposta para: ' : 'Hello STATVS, please send me a proposal for: ') + enquiryName + '\n' + siteAddress(page, pt))

  const isKitchen = product.category === 'kitchen'
  const fixed = hasFixedPresentation(product)
  const actions = editActions || <ProductActions saved={saved} onSave={save} proposalPath={proposalPath} piece={asked} enquiryName={enquiryName} page={page} whatsapp={whatsapp} pt={pt} />
  const kitchenRange = product.collectionSlug || location.state?.product?.collection
  const kitchenPhoto = isKitchen && kitchenCollectionPhotos[kitchenRange]
  const pieces = detailCollection(product)
  const allRelated = relatedProducts(product, selectedPart)
    .filter(item => !pieces.some(piece => piece.id === item.id || piece.setId === item.id))
  const related = allRelated.filter(item => !relatedFeature || matchesFeature(item, relatedFeature)).slice(0, 6)
  const collection = productCollectionLabel(product, pt)
  const kicker = product.category === 'shade' ? collection
    : pt ? `${isKitchen ? 'Gama' : 'Coleção'} ${collection}` : `${collection} ${isKitchen ? 'Range' : 'Collection'}`
  // A parasol lists the classes of its fabrics where other products list colours.
  const fabricClasses = product.colors?.length && product.colors.every(({ name }) => /^Class \d$/.test(name)) && product.colors.map(({ name }) => name.slice(6)).reverse()
  const frames = look && !look.onView ? <>
    <FrameOptions pt={pt} names={baseFrames} selected={lookChoice.frame || photographedFrame} clearable={Boolean(lookChoice.frame)} studies={product.studyFrames} shown={onLookPhoto ? look.frame : undefined} onChange={name => chooseLook('frame', name)} />
    {look.rope && <RopeOptions pt={pt} selected={lookChoice.rope} shown={onLookPhoto} noted={!['', look.frame].includes(lookChoice.frame || frameFinish)} onChange={name => chooseLook('rope', name)} />}
  </> : product.photosByFrame && <FrameOptions pt={pt} names={Object.keys(product.photosByFrame)}
    selected={photographedFrame} photographed studies={product.studyFrames} onChange={name => switchFinish('frame', name)} />
  // The small picture beside the button on phones, once there is a choice to see.
  const showsChoice = look || photographedFrame || photographedFabric || finish || table
    || (hasColourPreview && (studyView ? onStudyPhoto && Boolean(previewColour) : !previewTarget.sampleOnly && !product.sampleOnly && !inSetting))
  // Always on the page: a screen reader only speaks a change in a region it already knows.
  const news = [
    photographedFabric && !previewColour && `${product.studyFabric ? (pt ? 'Tecido' : 'Fabric') : pt ? 'Tecido na fotografia' : 'Photographed fabric'}: ${fabricLabel(photographedFabric)}`,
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
        <ProductPhotos photos={photos} active={active} activeImg={activeImg} piece={`${id} ${selectedPart}`} pt={pt} mainPhoto={mainPhoto}
          className={product.copy ? ' catalogue-gallery' : hasColourPreview && !studyView ? ' colour-preview-gallery' : ''}
          onSelect={showPhoto} onOpen={index => { setActiveImg(index); setLightboxOpen(true) }} onError={photoError} />

        <aside className="rd-product-panel">
          {product.tag && <span className={`tag ${product.tag === 'New' ? 'tag-new' : 'tag-popular'}`}>{product.tag}</span>}
          {!product.standalone && <span className="rd-kicker fs" data-no-translate>{kicker}</span>}
          <h1 className="rd-title ff" data-no-translate>{displayName}</h1>
          {brandsOf(branded).length > 0 && <p className="product-brand fs"><span className="sr-only" data-no-translate>{pt ? 'Marca: ' : 'Brand: '}</span><ProductBrand product={branded} pt={pt} /></p>}
          {table && <TableFinishes choice={table} pt={pt} onChange={switchFinish} />}

          {needsPiece && !editing && pieces.length > 0 && <a className="detail-choose-piece" href="#collection-pieces" data-no-translate>
            {pt ? 'Escolher uma peça para ver os tecidos' : 'Choose a piece to see its fabrics'} <span aria-hidden="true">↓</span>
          </a>}
          {hasColourPreview && <ProductColourPicker model={previewTarget} variants={fabricVariants(product, modulePart)} showNames={!fixed}
            selected={previewColour} onChange={chooseFabric} pt={pt} samplesPath={samples}
            settingFabric={originals[active] === product.settingImage ? undefined : settingFabrics[id]}
            photoFabric={product.photoFabrics?.[studioIndex] || photographedFabric}
            sampleOnly={!studyView && Boolean(product.sampleOnly || previewTarget.sampleOnly)}
            otherView={Boolean(studyView) && !onStudyPhoto} inSetting={inSetting} />}
          {product.copy && <ProductFinishes product={product} choice={choice} frames={frames} showFabricName={photographedFabric && !hasColourPreview} samplesPath={hasColourPreview ? '' : samples} pt={pt} onChange={switchFinish} />}
          {product.captions && caption && <p className="configuration-caption" data-no-translate>{caption[pt ? 1 : 0]}</p>}
          {product.tagline && !shortTexts[id] && !product.copy && !product.captions && (pt && portuguese().ptTaglines[product.id]
            ? <p className="rd-lede fs" data-no-translate>{portuguese().ptTaglines[product.id]}</p>
            : <p className="rd-lede fs">{product.tagline}</p>)}
          {shortTexts[id] && <p className="rd-lede fs" data-no-translate>{shortTexts[id][pt ? 1 : 0]}</p>}
          {shownWith[id] && <p className="rd-lede fs" data-no-translate>{pt
            ? `Na fotografia há também ${shownWith[id][1]}. Pergunte ao showroom o que está incluído.`
            : `Shown with ${shownWith[id][0]}. Ask the showroom what is included.`}</p>}
          {photoNote && <p className="rd-lede fs" data-no-translate>{photoNote}</p>}

          {!previewTarget && (fabricClasses ? <p className="rd-fabric-classes fs" data-no-translate><span>{pt ? 'Classe do tecido' : 'Fabric class'}</span>
            {fabricClasses.map(number => (pt ? 'Classe ' : 'Class ') + number).join(' · ')}</p>
          : Boolean(product.colors?.length) && <div className="rd-swatch-row" role="group" aria-label={pt ? 'Cores e acabamentos' : product.colorLabel || 'Colours'}>
            {product.colors.map(colour => (
              <div key={colour.name} title={finishName(colour.name, pt)} data-no-translate>
                <div className="rd-swatch" style={{ background: colour.hex }} />
                <span className="fs" style={{ display: 'block', marginTop: 8, fontSize: 12, color: 'var(--sand-d)', textAlign: 'center' }}>{finishName(colour.name, pt)}</span>
              </div>
            ))}
          </div>)}
          {productColourViews[id] && !previewTarget && <p className="colour-studio-note">{pt ? 'Esta vista ainda não tem pré-visualização de cor. Selecione uma vista preparada na galeria.' : 'Colour preview is not prepared for this view yet. Select a prepared gallery view.'}</p>}
          {offersFrame && <FrameOptions pt={pt} names={baseFrames} selected={frameFinish} shown={shownFrame} onChange={chooseFrame} />}
          {look?.onView && <RopeOptions pt={pt} selected={lookChoice.rope} shown={onLookPhoto} noted={!['', look.frame].includes(lookChoice.frame || frameFinish)} onChange={name => chooseLook('rope', name)} />}
          {!product.copy && frames}
          {settingFailed && <p data-no-translate>{pt ? 'A fotografia de ambiente está indisponível.' : 'The setting photo is unavailable.'}</p>}
          {previewError && <p role="alert">{pt ? 'Não foi possível carregar esta cor. Mostramos o original.' : 'This colour could not load. Showing the original.'}</p>}

          {product.sizeOptions?.length > 0 && <ProductSizes options={product.sizeOptions} selected={selectedSize} pt={pt} onChange={chooseSize} />}
          {!fixed && actions}
          {!editing && !product.fixedFinishes && isFurniture
            && <LocalizedLink data-no-translate className="bespoke-entry" to={bespokePath(id, { product, selection, table, finish, part: askedPart, view: askedView })}>
              {pt ? 'Explorar acabamentos por medida' : 'Explore bespoke finishes'}
            </LocalizedLink>}
          {fixed && actions}
          {!dimensionColumns(measured).length && !product.sizeOptions?.length && <LocalizedLink data-no-translate className="dimension-request" to={proposalPath + '&dimensions=1'}>{pt ? 'Pedir medidas' : 'Ask for dimensions'}</LocalizedLink>}
          <ProductTabs product={measured} displayName={displayName} pt={pt} active={activeTab} onChange={setActiveTab}
            length={table?.size?.label} part={modulePart} />
          {id === 'sicily-modular-set' && <SicilyPlan pt={pt} />}
        </aside>
      </div>

      {pieces.length > 0 && <CollectionStrip pieces={pieces} currentId={sicilyIds[modulePart] || id}
        fabric={previewColour?.name || selectedFabric} pt={pt} />}
      {product.heroVideo && (
        <details className="catalogue-product-film">
          <summary>{pt ? 'Ver o vídeo' : 'Watch the video'}</summary>
          <video controls playsInline preload="none" aria-label={pt ? `Vídeo: ${displayName}` : `Video: ${displayName}`} poster={product.heroVideoPoster}>
            <source src={product.heroVideo} type="video/mp4" />
          </video>
        </details>
      )}
      {kitchenPhoto && <KitchenBanner photo={kitchenPhoto} name={product.collection} range={kitchenRange} pt={pt} />}
      {allRelated.length > 0 && <RelatedProducts title={isKitchen || product.id === 'sicily-modular-set' ? 'Pieces that work together' : 'You may also like'} items={related}
        features={relatedFeatures(product, allRelated, pt)} feature={relatedFeature} pt={pt} onFeature={setRelatedFeature} allPath={CATEGORY_SLUGS[getProductFacets(product).category] ? '/products?cat=' + getProductFacets(product).category : '/products'} />}
      </main>

      {!editing && <PhoneBar saved={saved} onSave={save} proposalPath={proposalPath} whatsapp={whatsapp} pt={pt}>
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
          <FabricImage key={active} view={views[active]} src={images[active]} alt={photos[active].alt} onError={() => photoError(active)} />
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
  const product = pageProduct(id)
  if (!product) return <NotFound />
  return product.withdrawn ? <WithdrawnProduct product={product} pt={getLangFromPath(pathname) === 'pt'} /> : <ProductPage id={id} product={product} />
}
