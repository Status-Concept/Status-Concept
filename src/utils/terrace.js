import { siteAddress } from './siteAddress'
import { hasFixedPresentation } from './hasFixedPresentation'
import { sizeText } from './sizeText'
import { withQuery } from './withQuery'
import { fabricTitle, fabrics } from '../data/fabrics'
import { routableProducts } from '../data/productCatalog'
import { tableCaption, tableChoice } from '../data/tableFinishes'
import { finishName } from '../data/finishNames'
import { productOfSaved } from '../data/savedViews'
import { SICILY_PARTS, sicilyIds, sicilyPartNames } from '../data/sicilyModules'
import { measuredSizes } from '../data/showroomMeasures'
import { capacityOf } from '../data/diningCapacity'

import { currentFrame } from '../data/replacedFrames'
import { chosenLook, chosenLookImage, finishLooks } from '../colour-preview/finishLooks'
import { getColourTarget, productColourViews } from '../colour-preview/targets'
import { getFabricView, getStudyView, offeredFrame } from '../colour-preview/variants'
import { productThumbnail } from './productThumbnail'
import { isInternalCode } from './productLabels'

export const fabricCode = name => fabrics.find(f => f.name === name)?.code || (name === 'Lungo 002' ? '002' : '')
export const fabricFor = code => code && fabrics.find(f => fabricCode(f.name) === code)

export function terraceItem({ product, name, image, view, part, configuration, finish, colour, frame, rope, top, size, reference }) {
  const params = new URLSearchParams()
  if (finish) params.set('finish', finish)
  if (part) params.set('part', part)
  if (view) params.set('view', String(view))
  if (colour) params.set('fabric', fabricCode(colour.name))
  if (top) params.set('top', top)
  if (frame) params.set('frame', frame)
  if (rope) params.set('rope', rope)
  if (size?.sku) params.set('size', size.sku)
  const page = '/product/' + product.id
  const route = withQuery(page, params)
  return {
    id: route === page ? product.id : route, productId: product.id, route, name, img: image,
    sku: size?.sku || product.sku, size: size?.label, frame, rope: rope || undefined, top, fabric: colour?.name,
    configuration, reference, quantity: 1
  }
}

// How the catalogue saved this piece before the choice was part of the entry.
// Only while the page shows the choice it opens with: another size is another piece.
export function earlierSavedId({ product, part }, id) {
  const table = tableChoice(product.id, new URLSearchParams(part && { part }))
  const view = product.id === 'sicily-modular-set' ? SICILY_PARTS.indexOf(part) : -1
  const opensWith = terraceItem({
    product, part, view: Math.max(view, 0), top: table?.top.code, frame: table?.frame.name || product.photographedFrame, size: table?.size || product.sizeOptions?.[0],
    colour: product.photographedFabric && { name: product.photographedFabric },
  })
  if (id !== opensWith.id) return undefined
  return sicilyIds[part] || terraceItem({ product, part }).id
}

const catalogue = new Map(routableProducts.map(product => [product.id, product]))
// The earliest lists name a module of the Sicily by itself, without saying that it is a part of the set.
const savedModule = item => SICILY_PARTS.find(part => sicilyIds[part] === productOfSaved(item.id))
const savedProduct = item => catalogue.get(savedModule(item) ? 'sicily-modular-set' : item.productId || productOfSaved(item.id))

export function editableProduct(item) {
  const product = savedProduct(item)
  if (!product || hasFixedPresentation(product) || !['lounge', 'dining', 'tables', 'sunlounger'].includes(product.category)) return null
  const id = product.id
  return productColourViews[id] || product.finishes?.length > 1 || product.sizeOptions?.length > 1
    || tableChoice(id, savedChoice(item)) || product.photosByFabric || product.photosByFrame || finishLooks.has(id) ? id : null
}
const savedChoice = item => new URLSearchParams(savedModule(item) ? { part: savedModule(item) } : (item.route || item.id || '').split('?')[1])

export function comparablePiece(item) {
  const product = savedProduct(item)
  return product && !hasFixedPresentation(product) && ['lounge', 'dining', 'tables', 'sunlounger'].includes(product.category)
}

export function comparisonSizes(item, facts) {
  const product = savedProduct(item)
  if (!product) return []
  const query = savedChoice(item)
  const rows = measuredSizes(product, query.get('finish'), facts)
  if (product?.id === 'local-product-2c87b088d9e8') return rows.filter(row => row.l === item.size)
  const part = query.get('part')
  if (part && product?.id === 'sicily-modular-set') {
    const row = rows[SICILY_PARTS.indexOf(part)]
    return row ? [row] : []
  }
  return rows
}

/** For how many people a saved table is, in its length. */
export function savedSeats(item) {
  const product = savedProduct(item)
  return product && capacityOf(product).find(size => !size.length || size.length + ' cm' === item.size)?.seats
}

// The picture of the choice in the saved address, as the product page shows it today.
function choicePhoto(product, params) {
  const { id } = product
  const table = tableChoice(id, params)
  if (table) return table.image
  const part = params.get('part')

  const fabric = fabricFor(params.get('fabric'))?.name
  const finish = product.finishes?.find(item => item.key === params.get('finish'))
  const look = chosenLookImage(id, { frame: params.get('frame'), rope: params.get('rope'), fabric })
  if (look) return look
  if (part || productColourViews[id]) {
    const target = getColourTarget(id, part, Number(params.get('view')) || 0, finish)
    const { model, colour, framed } = getFabricView(target, fabric, offeredFrame(id, params.get('frame')))
    if (part || colour || framed || params.has('view')) return colour?.image || framed || model?.original
  }
  return finish?.images[0] || getStudyView(id, fabric)?.colour?.image
    || product.photosByFabric?.[fabric]?.[0] || product.photosByFrame?.[params.get('frame')]?.[0]
}

// The picture lists show for a saved piece today. Its own may have been repaired and renamed since.
export function currentPhoto(item) {
  const product = savedProduct(item)
  return product && (choicePhoto(product, savedChoice(item)) || productThumbnail(product))
}

/** Whether the showroom still offers a saved piece: 'offered', 'withdrawn', or 'unknown' when it has no page either. */
export function savedState(item) {
  const product = savedProduct(item)
  return !product ? 'unknown' : product.withdrawn ? 'withdrawn' : 'offered'
}

const withdrawnChoice = [
  'Finish to choose: the saved combination is no longer offered',
  'Acabamento a escolher: a combinação guardada já não existe',
]

// A finish keeps its key when its description changes. One that was withdrawn must not be asked for.
function currentConfiguration(item) {
  const finishes = savedProduct(item)?.finishes
  const key = finishes && savedChoice(item).get('finish')
  if (!key) return item.configuration
  return finishes.find(finish => finish.key === key)?.captions || withdrawnChoice
}

// An account keeps the address and the quantity of a piece, nothing else. The address says what was chosen.
function fromAddress(saved) {
  const product = savedProduct(saved)
  if (saved.name || !product) return saved
  const params = savedChoice(saved)
  const table = tableChoice(product.id, params)
  const size = table ? table.size : product.sizeOptions?.find(option => option.sku === params.get('size'))
  return {
    sku: size?.sku || product.sku, size: size?.label, top: table?.top.code, frame: table?.frame.name || params.get('frame') || undefined,
    rope: chosenLook(product.id, '', params.get('rope')).rope || undefined,
    configuration: table && tableCaption(table),
    route: saved.id.startsWith('/') ? saved.id : undefined, collection: product.collectionName || product.collection,
    ...saved, productId: product.id,
  }
}

// A saved piece keeps the name of the language it was saved in, so show the current one.
export function inLanguage(stored, pt) {
  const saved = fromAddress(stored)
  // A product that joined another one may stand for one of its fabrics.
  const item = { ...saved, configuration: currentConfiguration(saved), fabric: saved.fabric || fabricFor(savedChoice(saved).get('fabric'))?.name }
  // Older named Bali entries may retain the frame only in the migrated URL.
  const product = savedProduct(saved)
  const storedFrame = saved.frame || (product?.id === 'bali' && savedChoice(saved).get('frame')) || undefined
  const frame = currentFrame(product?.id || saved.productId, storedFrame)
  // Its picture shows the finish it was saved in, so the list takes today's.
  if (frame !== saved.frame) Object.assign(item, { frame, img: undefined })
  const part = savedChoice(item).get('part')
  // The name of a Sicily module says which one it is. Earlier lists could name another one beside it.
  if (sicilyPartNames[part] && savedProduct(item)?.id === 'sicily-modular-set') {
    return { ...item, name: sicilyPartNames[part][pt ? 1 : 0], configuration: undefined }
  }
  if (!product || part) return item
  // A piece that now comes in one fabric only was perhaps saved in another.
  if (product.studyFabric) item.fabric = product.photographedFabric
  const name = fabricTitle((pt && product.ptName) || product.name, productColourViews[product.id] && item.fabric)
  // The showroom and the supplier know the kitchens by their English name.
  return { ...item, name, reference: product.category === 'kitchen' && name !== product.name ? product.name : undefined }
}

const words = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || []

// "Sicily Ottoman" has already said "Ottoman", and "Sofá Berlin de três lugares" has said "Sofá de três lugares".
function saidByName(name, text) {
  const said = new Set(words(name))
  return words(text).every(word => said.has(word))
}

/** What was chosen of a piece, without its name. */
// The codes of the supplier are for the showroom: the message has them, and the page does not (`codes`).
export function selectionDetails(item, pt, codes = true) {
  const fabric = item.fabric?.replace('Lead Chine','Lead Chiné')
  const code = fabricCode(item.fabric)
  const configuration = item.configuration?.[pt ? 1 : 0]
  return [
    item.reference, configuration && !saidByName(item.name || '', configuration) && configuration, sizeText(item.size, pt),
    codes && item.sku && !isInternalCode(item.sku) && (pt ? 'Ref. ' : 'SKU ') + item.sku,
    fabric && [pt ? 'Tecido' : 'Fabric', fabric, !fabric.endsWith(code) && code].filter(Boolean).join(' '),
    item.frame && (pt ? 'Estrutura a confirmar: ' : 'Frame to confirm: ') + finishName(item.frame, pt),
    item.rope && (pt ? 'Corda a confirmar: ' : 'Rope to confirm: ') + finishName(item.rope, pt),
  ].filter(Boolean).join(' · ')
}

// `counted` puts the quantity first, as the lists of several pieces need. A single product goes without it.
export const selectionLine = (item, pt, counted = true) => [
  (counted ? (item.quantity || 1) + ' × ' : '') + (item.name || item.id), selectionDetails(item, pt),
].filter(Boolean).join(' · ')

// The page of a saved piece, on the choice that was saved.
const savedPage = item => {
  const choice = savedChoice(item)
  return withQuery('/product/' + savedProduct(item).id, choice)
}

/** The request for a proposal. It leaves out what the showroom no longer offers. */
export function terraceDraft(items, pt, opening = pt ? 'Olá STATVS, gostaria de receber uma proposta para o meu terraço.' : 'Hello STATVS, please send me a proposal for my terrace.') {
  const rows = items.filter(item => savedState(item) === 'offered').map(item => {
    const piece = inLanguage(item, pt)
    return {
      id: item.id, name: (item.quantity || 1) + ' × ' + (piece.name || item.id),
      details: selectionDetails(piece, pt), photo: currentPhoto(item),
      note: item.note ? (pt ? 'Nota: ' : 'Note: ') + item.note : '',
      url: siteAddress(savedPage(item), pt),
    }
  })
  const format = links => rows.length ? [opening, ...rows.map(({ name, details, note, url }) =>
    [[name, details].filter(Boolean).join(' · '), note, links && url].filter(Boolean).join('\n'))].join('\n') : ''
  return { text: format(true), compact: format(false), rows }
}

export const terraceMessage = (items, pt, opening) => terraceDraft(items, pt, opening).text
