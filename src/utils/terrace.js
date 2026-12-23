import { fabrics } from '../data/fabrics'
import { routableProducts } from '../data/productCatalog'
import { tableChoice } from '../data/tableFinishes'
import { finishName } from '../data/finishNames'
import { productThumbnail } from './productThumbnail'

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
  })
  if (id !== opensWith.id) return undefined
  return sicilyModules[view]?.[1] || terraceItem({ product, part }).id
}

const catalogue = new Map(routableProducts.map(product => [product.id, product]))

// The picture lists show for a saved piece today. Its own may have been repaired and renamed since.
export function currentPhoto(item) {
  const product = catalogue.get(item.productId || item.id)
  return product && productThumbnail(product)
}

// A saved piece keeps the name of the language it was saved in, so show the current one.
// A module of a set has no product of its own and keeps its name.
export function inLanguage(item, pt) {
  const product = !/[?&]part=/.test(item.route || item.id) && catalogue.get(item.productId || item.id)
  if (!product) return item
  const name = (pt && product.ptName) || product.name
  // The showroom and the supplier know the kitchens by their English name.
  return { ...item, name, reference: product.category === 'kitchen' && name !== product.name ? product.name : undefined }
}

export function selectionLine(item, pt) {
  const fabric = item.fabric?.replace('Lead Chine','Lead Chiné')
  const code = fabricCode(item.fabric)
  return [
    (item.quantity || 1) + ' × ' + (item.name || item.id), item.reference,
    item.configuration?.[pt ? 1 : 0], item.size,
    item.sku && 'SKU ' + item.sku,
    fabric && [pt ? 'Tecido' : 'Fabric', fabric, !fabric.endsWith(code) && code].filter(Boolean).join(' '),
    item.frame && (pt ? 'Estrutura a confirmar · ' : 'Frame to confirm · ') + finishName(item.frame, pt)
  ].filter(Boolean).join(' · ')
}

export function terraceMessage(items, pt) {
  return [pt ? 'Olá STATVS, gostaria de receber uma proposta para o meu terraço.' : 'Hello STATVS, please send me a quotation for my terrace.',
    ...items.map(item => selectionLine(inLanguage(item, pt), pt))].join('\n')
}
