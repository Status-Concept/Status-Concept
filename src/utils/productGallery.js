import sicilyCornerImg from '../assets/images/sicily-corner.jpg'
import { chosenLook, lookFabrics, lookImage, lookOf } from '../colour-preview/finishLooks'
import { getColourTarget, productColourViews } from '../colour-preview/targets'
import { getFabricView, getStudyView, offeredFrame } from '../colour-preview/variants'
import { limitPageImages } from '../config/contentLimits'
import { approvedExtraPhoto, approvedWhitePhoto, isApprovedWhitePhoto, parasolPhoto } from '../data/approvedWhitePhotos'
import { listCover } from '../data/listCovers'
import { withoutMaterialSwatches } from '../data/materialSwatchImages'
import { setScene, terraceScene } from '../data/terraceScenes'
import { fabricFor } from './terrace'

/** Whether a size is the one the page opens with. */
export const onFirstSize = (product, sku) => !sku || sku === product.sizeOptions?.[0]?.sku

/** The finishes, frame and fabric that the address asks for, as the photographs can show them. */
export function chosenFinishes(id, product, params) {
  const requestedFabric = fabricFor(params.get('fabric'))?.name
  const requestedFrame = params.get('frame')
  // An old link may ask for a finish that no longer exists: the page opens on the first one and says so.
  const known = !product.finishes || product.finishes.some(item => item.key === params.get('finish'))
  const requestedFinish = known ? params.get('finish') : null
  const missingFinish = Boolean(!known && params.get('finish'))
  // A finish may have a different number of original camera angles.
  const selectedFabric = product.photosByFabric?.[requestedFabric] ? requestedFabric : product.photographedFabric
  // Antigua's alternate fabric has different angles. Open those photos on the
  // first click and leave out the scene that shows the original arrangement.
  const separateFabricPhotos = product.keepViewOnFabricChange && selectedFabric !== product.photographedFabric
  const finish = product.finishes?.find(item => item.key === requestedFinish) || product.finishes?.[0]
  return {
    look: lookOf(id, selectedFabric), lookChoice: chosenLook(id, requestedFrame, params.get('rope')),
    requestedFabric, requestedFrame, requestedFinish, selectedFabric, separateFabricPhotos, photographedFabric: selectedFabric, finish, missingFinish,
    photographedFrame: Object.hasOwn(product.photosByFrame || {}, requestedFrame) ? requestedFrame : product.photographedFrame,
    photographedFinish: finish,
  }
}

/**
 * The photographs of the page in their order, each with the fabric preview it can show, and
 * what the open one is: the whole set, a setting, or a view that takes another fabric.
 */
export function productGallery({ id, product, table, choice, params, settingFailed, setFirst, activeImg }) {
  const { look, lookChoice, requestedFabric, requestedFrame, requestedFinish, photographedFabric, photographedFrame, photographedFinish, separateFabricPhotos } = choice
  // Another colour of the metal or the rope is shown on one photograph only, so that one goes first.
  const lookPhoto = look && !look.onView && (lookChoice.frame || lookChoice.rope) ? look.original : undefined
  const part = params.get('part')
  // The first photograph of a table is the one of its finishes. Any other shows it in a set.
  const tablePhotos = table ? [table.image, ...product.images.slice(1)] : []
  const gallery = withoutMaterialSwatches(table ? tablePhotos : photographedFinish?.images || product.photosByFrame?.[photographedFrame]
    || product.photosByFabric?.[photographedFabric] || product.images)
  // The fabric study for some dining chairs is on their set photo, sometimes
  // beyond the gallery limit. Bring that exact view forward before limiting.
  const studyView = productColourViews[id] ? null : getStudyView(id, requestedFabric)
  const studyPhoto = studyView?.colour && studyView.model.original
  const photos = studyPhoto && gallery.includes(studyPhoto)
    ? [studyPhoto, ...gallery.filter(image => image !== studyPhoto)] : gallery
  const studioPhotos = limitPageImages(photos.length ? photos : [product.image || sicilyCornerImg], product)
    .filter(image => !settingFailed || image !== product.settingImage)
  const usesDefaultPhotos = !part && !table && params.get('view') === null
    && (!requestedFinish || requestedFinish === product.finishes?.[0]?.key) && (!requestedFrame || Boolean(look && !look.onView)) && (!requestedFabric || Boolean(studyView))
  // The white picture of a parasol is of no size in particular, so it is only shown with the one the page opens with.
  const approvedMain = usesDefaultPhotos ? approvedWhitePhoto(id) || (onFirstSize(product, params.get('size')) ? parasolPhoto(id) : undefined) : undefined
  const approvedExtra = usesDefaultPhotos ? approvedExtraPhoto(id) : undefined
  // Start with the camera view used by the fabric renderer. A catalogue
  // cover can show a different number of pieces or another frame finish.
  const wholeSet = setFirst ? listCover(id) : undefined
  const galleryOrder = productColourViews[id]
    ? [wholeSet, ...studioPhotos, approvedMain, approvedExtra]
    : [lookPhoto, studyPhoto, approvedMain, ...studioPhotos, approvedExtra]
  // A digital terrace illustration closes the standard gallery. It shows the
  // catalogue fabric, so it is left out while another fabric's own photographs are open.
  // It shows the frame the page opens with too, so it is left out while another finish is open.
  const openingFrame = (!requestedFrame && !lookChoice.rope) || (product.photosByFrame && photographedFrame === product.photographedFrame)
  // A table's shows the finishes it opens with.
  const ownScene = !part && (table ? table.original : openingFrame) ? terraceScene(id) : undefined
  const onFirstFinish = !requestedFinish || requestedFinish === product.finishes?.[0]?.key
  const scenes = separateFabricPhotos ? [] : (onFirstFinish ? [ownScene, setScene(id)] : [openingFrame && terraceScene(photographedFinish?.scene)]).filter(Boolean)
  // A photograph of the piece in a setting: it shows its own fabric, whichever one is chosen for the studio views.
  const setting = product.settingImage && !photographedFinish?.scene && !part && !table && !settingFailed && !studioPhotos.includes(product.settingImage) ? product.settingImage : undefined
  const originals = [...new Set([...galleryOrder, setting, ...scenes].filter(Boolean))]
  const studioPosition = index => Math.max(0, studioPhotos.indexOf(originals[index]))
  // Catalogue photographs take priority over older colour studies with different geometry.
  const withLook = (view, image) => {
    if (!look || image !== look.original) return view
    const fabric = look.onView ? view.colour?.name : lookFabrics(id, look).find(name => name === view.colour?.name)
    const picture = lookImage(look, { frame: look.onView ? offeredFrame(id, requestedFrame) : lookChoice.frame, rope: lookChoice.rope, fabric })
    return picture ? { ...view, framed: picture, colour: view.colour && { ...view.colour, image: picture } } : view
  }
  const views = originals.map((image, index) => {
    if (scenes.includes(image) || image === wholeSet || image === setting) return {}
    if (studyView) return withLook(image === studyView.model.original ? studyView : {}, image)
    const view = getFabricView(getColourTarget(id, null, studioPosition(index), photographedFinish), requestedFabric, offeredFrame(id, requestedFrame))
    return !look && (isApprovedWhitePhoto(image) || view.model?.sampleOnly || product.sampleOnly) ? { ...view, referenceOnly: true } : withLook(view, image)
  })
  const active = activeImg < originals.length ? activeImg : 0
  const open = originals[active]
  const onScene = scenes.includes(open)
  const inSetting = onScene || Boolean(product.settingImage && open === product.settingImage)
  const onWholeSet = Boolean(wholeSet) && open === wholeSet
  // Photographs without a view of their own offer the choices of the first one that has.
  const { model: previewTarget, colour: previewColour } = studyView || views[inSetting || onWholeSet ? setFirst : active]
  return {
    active, originals, views, scenes, studioPhotos, studioPosition, studyView, onScene, inSetting, onWholeSet, previewTarget, previewColour,
    images: originals.map((image, index) => (views[index].referenceOnly ? image : views[index].colour?.image || views[index].framed || image)),
    onLookPhoto: Boolean(look) && open === look.original,
    onStudyPhoto: Boolean(studyView) && open === studyView.model.original,
  }
}
