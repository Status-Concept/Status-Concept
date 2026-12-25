import { sizeText } from './sizeText'
import { fabrics } from '../data/fabrics'
import { routableProducts } from '../data/productCatalog'
import { tableChoice } from '../data/tableFinishes'
import { finishName } from '../data/finishNames'
import { diningPieces } from '../data/diningPieces'
import { currentFrame } from '../data/replacedFrames'
import { getColourTarget, productColourViews } from '../colour-preview/targets'
import { getFabricView, getStudyView, offeredFrame } from '../colour-preview/variants'
import { productThumbnail } from './productThumbnail'
import { isInternalCode } from './productLabels'

export const fabricCode = name => fabrics.find(f => f.name === name)?.code || (name === 'Lungo 002' ? '002' : '')
export const fabricFor = code => code && fabrics.find(f => fabricCode(f.name) === code)

export function terraceItem({ product, name, image, view, part, configuration, finish, colour, frame, top, size, reference }) {
  const params = new URLSearchParams()
  if (finish) params.set('finish', finish)
  if (part) params.set('part', part)
  if (view) params.set('view', String(view))
  if (colour) params.set('fabric', fabricCode(colour.name))
  if (top) params.set('top', top)
  if (frame) params.set('frame', frame)
  if (size?.sku) params.set('size', size.sku)
  const route = '/product/' + product.id + (params.size ? '?' + params : '')
  return {
    id: params.size ? route : product.id, productId: product.id, route, name, img: image,
    sku: size?.sku || product.sku, size: size?.label, frame, top, fabric: colour?.name,
    configuration, reference, quantity: 1
  }
}

const sicilyModules = [['corner', 'sicily-corner-module'], ['centre', 'sicily-centre-module'], ['ottoman', 'sicily-ottoman']]

// How the catalogue saved this piece before the choice was part of the entry.
// Only while the page shows the choice it opens with: another size is another piece.
export function earlierSavedId({ product, part }, id) {
  const table = tableChoice(product.id, new URLSearchParams(part && { part }))
  const view = product.id === 'sicily-modular-set' ? sicilyModules.findIndex(([name]) => name === part) : -1
  const opensWith = terraceItem({
    product, part, view: Math.max(view, 0), top: table?.top.code, frame: table?.frame.name || product.photographedFrame, size: table?.size || product.sizeOptions?.[0],
    colour: product.photographedFabric && { name: product.photographedFabric },
  })
  if (id !== opensWith.id) return undefined
  return sicilyModules[view]?.[1] || terraceItem({ product, part }).id
}

const catalogue = new Map(routableProducts.map(product => [product.id, product]))
const savedProduct = item => catalogue.get(item.productId || item.id)
const savedChoice = item => new URLSearchParams((item.route || item.id || '').split('?')[1])

// The picture of the choice in the saved address, as the product page shows it today.
function choicePhoto(product, params) {
  const { id } = product
  const table = tableChoice(id, params)
  if (table) return table.image
  const part = params.get('part')
  const piece = diningPieces(id).find(item => item.part === part)
  if (piece) return piece.img
  const fabric = fabricFor(params.get('fabric'))?.name
  if (part || productColourViews[id]) {
    const target = getColourTarget(id, part, Number(params.get('view')) || 0)
    const { model, colour, framed } = getFabricView(target, fabric, offeredFrame(id, params.get('frame')))
    if (part || colour || framed || params.has('view')) return colour?.image || framed || model?.original
  }
  const finish = product.finishes?.find(item => item.key === params.get('finish'))
  return finish?.images[0] || getStudyView(id, fabric)?.colour?.image
    || product.photosByFabric?.[fabric]?.[0] || product.photosByFrame?.[params.get('frame')]?.[0]
}

// The picture lists show for a saved piece today. Its own may have been repaired and renamed since.
export function currentPhoto(item) {
  const product = savedProduct(item)
  return product && (choicePhoto(product, savedChoice(item)) || productThumbnail(product))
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

// A saved piece keeps the name of the language it was saved in, so show the current one.
// A module of a set has no product of its own and keeps its name.
export function inLanguage(saved, pt) {
  const item = { ...saved, configuration: currentConfiguration(saved) }
  const frame = currentFrame(saved.productId, saved.frame)
  // Its picture shows the finish it was saved in, so the list takes today's.
  if (frame !== saved.frame) Object.assign(item, { frame, img: undefined })
  const product = !savedChoice(item).has('part') && savedProduct(item)
  if (!product) return item
  const name = (pt && product.ptName) || product.name
  // The showroom and the supplier know the kitchens by their English name.
  return { ...item, name, reference: product.category === 'kitchen' && name !== product.name ? product.name : undefined }
}

// `counted` puts the quantity first, as the lists of several pieces need. A single product goes without it.
export function selectionLine(item, pt, counted = true) {
  const fabric = item.fabric?.replace('Lead Chine','Lead Chiné')
  const code = fabricCode(item.fabric)
  return [
    (counted ? (item.quantity || 1) + ' × ' : '') + (item.name || item.id), item.reference,
    item.configuration?.[pt ? 1 : 0], sizeText(item.size, pt),
    item.sku && !isInternalCode(item.sku) && (pt ? 'Ref. ' : 'SKU ') + item.sku,
    fabric && [pt ? 'Tecido' : 'Fabric', fabric, !fabric.endsWith(code) && code].filter(Boolean).join(' '),
    item.frame && (pt ? 'Estrutura a confirmar · ' : 'Frame to confirm · ') + finishName(item.frame, pt)
  ].filter(Boolean).join(' · ')
}

export function terraceMessage(items, pt) {
  return [pt ? 'Olá STATVS, gostaria de receber uma proposta para o meu terraço.' : 'Hello STATVS, please send me a proposal for my terrace.',
    ...items.map(item => selectionLine(inLanguage(item, pt), pt))].join('\n')
}
