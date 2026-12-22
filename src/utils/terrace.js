import { fabrics } from '../data/fabrics'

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

export function selectionLine(item, pt) {
  const fabric = item.fabric?.replace('Lead Chine','Lead Chiné')
  const code = fabricCode(item.fabric)
  return [
    (item.quantity || 1) + ' × ' + (item.name || item.id), item.reference,
    item.configuration?.[pt ? 1 : 0], item.size,
    item.sku && 'SKU ' + item.sku,
    fabric && [pt ? 'Tecido' : 'Fabric', fabric, !fabric.endsWith(code) && code].filter(Boolean).join(' '),
    item.frame && (pt ? 'Estrutura a confirmar · ' : 'Frame to confirm · ') + item.frame
  ].filter(Boolean).join(' · ')
}

export function terraceMessage(items, pt) {
  return [pt ? 'Olá STATVS, gostaria de receber uma proposta para o meu terraço.' : 'Hello STATVS, please send me a quotation for my terrace.',
    ...items.map(item => selectionLine(item, pt))].join('\n')
}
