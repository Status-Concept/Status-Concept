import { pageProduct } from '../../../data/productPages'
import { ptSpecValue } from '../../../data/portuguese'
import { dimensionColumns, dimensionRows } from '../../../utils/dimensions'
import { productById } from '../sample'
import { canopySize, footprint } from './layout'

// What each line of measurements looks like from above, in the order of the lines. Only what the photographs or the name
// of the line show: where the backs and arms are, how many seats. A line without a drawing here is a plain shape.
const sofa = (seats, sides = {}) => ({ kind: 'sofa', seats, ...sides })
const both = { left: 'arm', right: 'arm' }
const single = { ...both, seats: 1 }
const ottoman = { kind: 'ottoman' }
const corner = sofa(1, { left: 'back' })
const berlin = { tone: 'lead', arm: 23, back: 23 }
const antigua = { tone: 'lead', arm: 23, back: 20, frame: 'white' }
const looks = {
  'sicily-modular-set': [{ tone: 'sand', arm: 20, back: 20, cushion: 22 }, corner, sofa(1), ottoman],
  'berlin-modular-sofa': [{ ...berlin, tone: 'nature' }, sofa(3, { left: 'arm', right: 'back' }), { kind: 'plain' }, corner, sofa(3, { left: 'arm', either: true }), sofa(2, { left: 'arm', either: true }), sofa(1)],
  berlin: [berlin, sofa(1, single), sofa(3, both)],
  'berlin-nature-grey-set': [{ ...berlin, tone: 'nature' }, sofa(1, single), sofa(3, both)],
  'berlin-three-seater': [berlin, sofa(3, both)],
  'berlin-armchair': [berlin, sofa(1, single)],
  'antigua-sofa-pair': [antigua, sofa(2, both), sofa(3, both)],
  'antigua-three-seater': [antigua, sofa(3, both)],
  'antigua-two-seater': [antigua, sofa(2, both)],
  'antigua-xl-lounge': [antigua, sofa(3, { left: 'arm' }), sofa(3, { right: 'arm' }), sofa(3, { left: 'back', right: 'arm' }), corner, sofa(1)],
  'aruba-s-lounge': [{ tone: 'coal', arm: 15, back: 18 }, sofa(2, { right: 'arm' }), sofa(3, { left: 'arm', right: 'back' }), sofa(2, both), sofa(1, single), ottoman],
  'dunbar-lounge': [{ tone: 'coal', arm: 16, back: 16, cushion: 0, tufts: true }, sofa(1, single), sofa(2, { ...both, seats: 1 }), { kind: 'ottoman', quilt: true }],
  'santorini-lounge': [{ tone: 'coal', arm: 18, back: 18, cushion: 0 }, sofa(1), corner, ottoman],
  'tokyo-lounge': [{ tone: 'linen', arm: 8, back: 9, wood: true, cushion: 17 }, sofa(1, single), sofa(2, both), sofa(3, both), { kind: 'slats' }],
  'versailles-lounge': [{ tone: 'coal', arm: 26, back: 24, cushion: 0 }, sofa(1), sofa(1, { left: 'arm' }), sofa(1, { right: 'arm' }), ottoman],
  'bali-lounge-2': [{ tone: 'lead', arm: 7, back: 5, wood: true, cushion: 20 }, sofa(1, single), ottoman],
  bali: [{ tone: 'lead', frame: 'dark' }, { kind: 'lounger', seats: 1 }],
  'crete-sun-lounger': [{ tone: 'coal' }, { kind: 'lounger', seats: 1, stripe: true }],
  gibraltar: [{ tone: 'coal', frame: 'dark' }, { kind: 'lounger', seats: 2 }],
  'bora-bora-slim': [{}, { kind: 'slats' }],
  'local-product-2c87b088d9e8': [{}, { kind: 'stone' }, { kind: 'stone' }, { kind: 'stone' }],
}

/**
 * The pieces of a product that can go on the plan, each one on its own with its own measurements. A product gives no
 * number of units, so nothing is ever added as a whole set. Without measurements there is a reason instead.
 */
export function planPieces(id) {
  const product = productById[id]
  const page = pageProduct(id) || {}
  if (!product || product.category === 'kitchen') return { product, pieces: [], reason: 'As cozinhas ainda não entram na planta.' }
  if (product.category === 'shade') {
    const pieces = (page.sizeOptions || []).flatMap(({ sku, label }) => {
      const size = canopySize(label)
      return size ? [{ key: `${id}:${sku}`, id, name: product.name, part: 'Chapéu de sol', look: { kind: 'canopy', round: size.round }, over: true, ...size }] : []
    })
    return { product, pieces, sizes: true, reason: pieces.length ? '' : 'Sem medidas. Peça-as à loja.' }
  }
  const [style = {}, ...parts] = looks[id] || []
  const pieces = (dimensionColumns(page).length ? dimensionRows(page) : []).flatMap((row, index) => {
    const size = footprint(row)
    // A lounger is measured from head to foot, and its head goes to the top of the plan.
    const look = { ...style, ...(parts[index] || { kind: 'plain' }) }
    const floor = look.kind === 'lounger' ? size && { w: size.d, d: size.w } : id === 'bali-lounge-2' ? size && { w: size.d, d: size.w } : size
    return floor ? [{ key: `${id}:${index}`, id, name: product.name, part: ptSpecValue(row.piece), look, over: false, ...floor }] : []
  })
  // The table is one piece in several sizes. Everywhere else the lines are different pieces.
  return { product, pieces, sizes: id === 'local-product-2c87b088d9e8', reason: pieces.length ? '' : 'Sem medidas. Peça-as à loja.' }
}

export const sizeName = ({ w, d, round }) => round ? `Ø ${w} cm` : `${w} × ${d} cm`
